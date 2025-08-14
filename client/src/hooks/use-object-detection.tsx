import { useState, useEffect, useRef } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Settings, InsertDetection } from "@shared/schema";
import { apiRequest } from "@/lib/queryClient";
import { loadModel, detectObjects, classifyPoliceVehicle, analyzeVehicleColors } from "@/lib/object-detection";
import { estimateDistance } from "@/lib/distance-estimation";
import { useAudioAlerts } from "./use-audio-alerts";

interface Detection {
  class: string;
  confidence: number;
  bbox: [number, number, number, number];
  distance?: number;
  vehicleType?: string;
  isNZPolice?: boolean;
}

export function useObjectDetection(videoRef: React.RefObject<HTMLVideoElement>, settings?: Settings) {
  const [detections, setDetections] = useState<Detection[]>([]);
  const [isProcessing, setIsProcessing] = useState(false);
  const [modelLoaded, setModelLoaded] = useState(false);
  const queryClient = useQueryClient();
  const { playAlert } = useAudioAlerts();

  const processingRef = useRef(false);
  const lastDetectionRef = useRef(0);

  const createDetectionMutation = useMutation({
    mutationFn: async (detection: InsertDetection) => {
      const res = await apiRequest("POST", "/api/detections", detection);
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/detections"] });
    },
  });

  // Load the AI model
  useEffect(() => {
    let isMounted = true;

    const initModel = async () => {
      try {
        await loadModel();
        if (isMounted) {
          setModelLoaded(true);
        }
      } catch (error) {
        console.error('Failed to load detection model:', error);
      }
    };

    initModel();
    return () => { isMounted = false; };
  }, []);

  // Process video frames for object detection
  useEffect(() => {
    if (!videoRef.current || !modelLoaded || !settings) {
      return;
    }

    const video = videoRef.current;
    let animationFrameId: number;

    const processFrame = async () => {
      if (processingRef.current || !video.videoWidth || !video.videoHeight) {
        animationFrameId = requestAnimationFrame(processFrame);
        return;
      }

      processingRef.current = true;
      setIsProcessing(true);

      try {
        // Detect objects in the current frame
        const predictions = await detectObjects(video);
        
        // Filter and analyze vehicles for NZ police characteristics
        const vehicleDetections = await Promise.all(
          predictions
            .filter(prediction => 
              ['car', 'truck', 'bus'].includes(prediction.class) && 
              prediction.score >= 0.3 // Much lower threshold to detect all vehicles
            )
            .map(async (prediction) => {
              const [x, y, width, height] = prediction.bbox;
              const distance = estimateDistance(width, height, video.videoWidth, video.videoHeight, prediction.class);
              
              // Enhanced NZ police vehicle classification
              const policeConfidence = classifyPoliceVehicle(prediction, video);
              
              // Analyze colors for NZ police patterns
              const colorAnalysis = await analyzeVehicleColors(video, prediction.bbox);
              
              // Determine if this is likely a NZ police vehicle or speed camera van
              // Require much stronger evidence to reduce false positives
              const isNZPolice = (policeConfidence > 0.9 && colorAnalysis.hasPoliceColors && colorAnalysis.hasLightBar) ||
                                (colorAnalysis.vehicleType === 'Skoda Superb' && colorAnalysis.hasPoliceColors && policeConfidence > 0.8) ||
                                (colorAnalysis.vehicleType === 'Holden Commodore' && colorAnalysis.hasPoliceColors && policeConfidence > 0.8);
              
              const isSpeedCamera = (colorAnalysis.isSpeedCamera && policeConfidence > 0.7) || 
                                   (colorAnalysis.vehicleType === 'Mobile Speed Camera Van' && colorAnalysis.isSpeedCamera);
              
              return {
                class: prediction.class,
                confidence: policeConfidence,
                bbox: [
                  (x / video.videoWidth) * 100,
                  (y / video.videoHeight) * 100,
                  (width / video.videoWidth) * 100,
                  (height / video.videoHeight) * 100,
                ] as [number, number, number, number],
                distance,
                vehicleType: colorAnalysis.vehicleType || (policeConfidence > 0.7 ? 'Police Vehicle' : prediction.class),
                isNZPolice: isNZPolice || isSpeedCamera,
                isSpeedCamera,
              };
            })
        );

        setDetections(vehicleDetections);

        // Check for NZ police vehicle detections to trigger alerts and save
        const policeDetections = vehicleDetections.filter(d => d.isNZPolice);

        if (policeDetections.length > 0) {
          const now = Date.now();
          const timeSinceLastDetection = now - lastDetectionRef.current;
          
          // Only process if it's been at least 5 seconds since last detection
          if (timeSinceLastDetection > 5000) {
            lastDetectionRef.current = now;

            // Play audio alert if enabled
            if (settings.audioEnabled) {
              playAlert();
            }

            // Save detection to backend
            const highestConfidenceDetection = policeDetections.reduce((max, current) => 
              current.confidence > max.confidence ? current : max
            );

            // Create canvas to capture frame
            const canvas = document.createElement('canvas');
            canvas.width = video.videoWidth;
            canvas.height = video.videoHeight;
            const ctx = canvas.getContext('2d');
            
            if (ctx) {
              ctx.drawImage(video, 0, 0);
              const imageData = canvas.toDataURL('image/jpeg', 0.8);

              const detectionData: InsertDetection = {
                confidence: highestConfidenceDetection.confidence,
                distance: highestConfidenceDetection.distance || null,
                boundingBox: JSON.stringify(highestConfidenceDetection.bbox),
                imageData: imageData,
              };

              createDetectionMutation.mutate(detectionData);
            }
          }
        }
      } catch (error) {
        console.error('Detection processing error:', error);
      } finally {
        processingRef.current = false;
        setIsProcessing(false);
      }

      // Continue processing at ~10 FPS to balance performance and detection accuracy
      setTimeout(() => {
        animationFrameId = requestAnimationFrame(processFrame);
      }, 100);
    };

    // Start processing when video is playing
    const handleVideoPlay = () => {
      animationFrameId = requestAnimationFrame(processFrame);
    };

    video.addEventListener('play', handleVideoPlay);

    return () => {
      video.removeEventListener('play', handleVideoPlay);
      if (animationFrameId) {
        cancelAnimationFrame(animationFrameId);
      }
      processingRef.current = false;
    };
  }, [videoRef, modelLoaded, settings, createDetectionMutation, playAlert]);

  return {
    detections,
    isProcessing,
    modelLoaded,
  };
}
