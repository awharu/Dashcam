import { useRef, useEffect, useState } from "react";
import { Settings } from "@shared/schema";
import { useCamera } from "@/hooks/use-camera";
import { useObjectDetection } from "@/hooks/use-object-detection";
import DetectionOverlay from "./detection-overlay";
import { Button } from "@/components/ui/button";
import { Expand, Camera } from "lucide-react";

interface VideoFeedProps {
  isRecording: boolean;
  settings?: Settings;
}

export default function VideoFeed({ isRecording, settings }: VideoFeedProps) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [isFullscreen, setIsFullscreen] = useState(false);

  const { stream, error: cameraError, isLoading } = useCamera();
  const { detections, isProcessing } = useObjectDetection(videoRef, settings);

  useEffect(() => {
    if (stream && videoRef.current) {
      videoRef.current.srcObject = stream;
    }
  }, [stream]);

  const toggleFullscreen = () => {
    if (!document.fullscreenElement) {
      videoRef.current?.requestFullscreen();
      setIsFullscreen(true);
    } else {
      document.exitFullscreen();
      setIsFullscreen(false);
    }
  };

  const captureScreenshot = () => {
    if (!videoRef.current || !canvasRef.current) return;

    const video = videoRef.current;
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');

    if (!ctx) return;

    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    ctx.drawImage(video, 0, 0);

    // Download screenshot
    const link = document.createElement('a');
    link.download = `screenshot-${new Date().toISOString()}.png`;
    link.href = canvas.toDataURL();
    link.click();
  };

  if (cameraError) {
    return (
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-xl font-semibold">Live Video Feed</h2>
          <div className="flex items-center space-x-2">
            <div className="w-3 h-3 bg-status-alert rounded-full"></div>
            <span className="text-sm text-gray-300">Camera Error</span>
          </div>
        </div>
        <div className="relative bg-black rounded-xl aspect-video overflow-hidden border-2 border-red-600 flex items-center justify-center">
          <div className="text-center">
            <p className="text-red-400 mb-2">Camera access denied or unavailable</p>
            <p className="text-sm text-gray-400">Please allow camera permissions and refresh</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-semibold">Live Video Feed</h2>
        <div className="flex items-center space-x-2">
          <div className={`w-3 h-3 rounded-full ${
            isLoading ? 'bg-status-warning animate-pulse' : 
            stream ? 'bg-status-safe animate-pulse' : 'bg-status-alert'
          }`}></div>
          <span className="text-sm text-gray-300" data-testid="text-camera-status">
            {isLoading ? 'Connecting...' : stream ? 'Camera Active' : 'Camera Inactive'}
          </span>
        </div>
      </div>

      <div className="relative bg-black rounded-xl aspect-video overflow-hidden border-2 border-gray-600">
        <video
          ref={videoRef}
          autoPlay
          playsInline
          muted
          className="w-full h-full object-cover"
          data-testid="video-feed"
        />
        
        <canvas ref={canvasRef} className="hidden" />
        
        {detections.length > 0 && (
          <DetectionOverlay detections={detections} />
        )}

        {isRecording && (
          <div className="absolute top-4 right-4 flex items-center space-x-2 px-3 py-1 bg-red-600/80 rounded-full backdrop-blur-sm">
            <div className="w-2 h-2 bg-red-200 rounded-full animate-pulse"></div>
            <span className="text-xs font-medium">REC</span>
          </div>
        )}

        {isProcessing && (
          <div className="absolute top-4 left-4 flex items-center space-x-2 px-3 py-1 bg-blue-600/80 rounded-full backdrop-blur-sm">
            <div className="w-2 h-2 bg-blue-200 rounded-full animate-pulse"></div>
            <span className="text-xs font-medium">Processing</span>
          </div>
        )}

        <div className="absolute bottom-4 left-4 flex space-x-2">
          <Button
            onClick={toggleFullscreen}
            size="sm"
            className="w-8 h-8 bg-black/50 hover:bg-black/70 rounded-lg flex items-center justify-center transition-colors p-0"
            data-testid="button-fullscreen"
          >
            <Expand size={14} className="text-white" />
          </Button>
          <Button
            onClick={captureScreenshot}
            size="sm"
            className="w-8 h-8 bg-black/50 hover:bg-black/70 rounded-lg flex items-center justify-center transition-colors p-0"
            data-testid="button-screenshot"
          >
            <Camera size={14} className="text-white" />
          </Button>
        </div>
      </div>
    </div>
  );
}
