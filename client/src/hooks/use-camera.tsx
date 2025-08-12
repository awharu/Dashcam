import { useState, useEffect, useRef } from "react";

export function useCamera() {
  const [stream, setStream] = useState<MediaStream | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const streamRef = useRef<MediaStream | null>(null);

  useEffect(() => {
    let isMounted = true;

    const initCamera = async () => {
      try {
        setIsLoading(true);
        setError(null);

        // Request camera access with optimal settings for object detection
        const mediaStream = await navigator.mediaDevices.getUserMedia({
          video: {
            width: { ideal: 1280 },
            height: { ideal: 720 },
            frameRate: { ideal: 30 },
            facingMode: 'environment', // Use rear camera if available
          },
          audio: false,
        });

        if (isMounted) {
          streamRef.current = mediaStream;
          setStream(mediaStream);
        } else {
          // Clean up if component was unmounted
          mediaStream.getTracks().forEach(track => track.stop());
        }
      } catch (err) {
        if (isMounted) {
          console.error('Camera access error:', err);
          if (err instanceof DOMException) {
            switch (err.name) {
              case 'NotAllowedError':
                setError('Camera access denied. Please allow camera permissions.');
                break;
              case 'NotFoundError':
                setError('No camera found on this device.');
                break;
              case 'NotReadableError':
                setError('Camera is already in use by another application.');
                break;
              default:
                setError('Camera access failed. Please check your camera settings.');
            }
          } else {
            setError('Camera access failed. Please try again.');
          }
        }
      } finally {
        if (isMounted) {
          setIsLoading(false);
        }
      }
    };

    initCamera();

    return () => {
      isMounted = false;
      if (streamRef.current) {
        streamRef.current.getTracks().forEach(track => track.stop());
        streamRef.current = null;
      }
    };
  }, []);

  const stopCamera = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(track => track.stop());
      streamRef.current = null;
      setStream(null);
    }
  };

  const restartCamera = () => {
    stopCamera();
    setIsLoading(true);
    setError(null);
    // The useEffect will automatically reinitialize the camera
  };

  return {
    stream,
    error,
    isLoading,
    stopCamera,
    restartCamera,
  };
}
