import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Maximize, Minimize, RotateCw, Volume2, VolumeX } from 'lucide-react';

interface MobileControlsProps {
  isMuted?: boolean;
  onToggleMute?: () => void;
}

export default function MobileControls({ isMuted = false, onToggleMute }: MobileControlsProps) {
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [orientation, setOrientation] = useState(window.screen.orientation?.type || 'portrait');

  useEffect(() => {
    const handleFullscreenChange = () => {
      setIsFullscreen(!!document.fullscreenElement);
    };

    const handleOrientationChange = () => {
      setOrientation(window.screen.orientation?.type || 'portrait');
    };

    document.addEventListener('fullscreenchange', handleFullscreenChange);
    window.addEventListener('orientationchange', handleOrientationChange);

    return () => {
      document.removeEventListener('fullscreenchange', handleFullscreenChange);
      window.removeEventListener('orientationchange', handleOrientationChange);
    };
  }, []);

  const toggleFullscreen = async () => {
    if (!document.fullscreenElement) {
      await document.documentElement.requestFullscreen();
      // Try to lock orientation to landscape on mobile
      if (window.screen.orientation && 'lock' in window.screen.orientation) {
        try {
          await (window.screen.orientation as any).lock('landscape');
        } catch (err) {
          console.log('Orientation lock not supported');
        }
      }
    } else {
      await document.exitFullscreen();
      // Unlock orientation when exiting fullscreen
      if (window.screen.orientation && 'unlock' in window.screen.orientation) {
        try {
          window.screen.orientation.unlock();
        } catch (err) {
          console.log('Orientation unlock not supported');
        }
      }
    }
  };

  const rotateScreen = async () => {
    if (window.screen.orientation && 'lock' in window.screen.orientation) {
      try {
        const currentOrientation = window.screen.orientation.type;
        const newOrientation = currentOrientation.includes('landscape') ? 'portrait' : 'landscape';
        await (window.screen.orientation as any).lock(newOrientation);
      } catch (err) {
        // Fallback: suggest manual rotation
        alert('Please rotate your device to change orientation');
      }
    }
  };

  return (
    <div className="fixed bottom-4 right-4 z-50 flex flex-col gap-2 sm:hidden">
      <Button
        onClick={toggleFullscreen}
        size="icon"
        className="bg-gray-800/90 hover:bg-gray-700 text-white rounded-full w-12 h-12 shadow-lg backdrop-blur-sm"
        data-testid="button-fullscreen"
      >
        {isFullscreen ? <Minimize className="h-5 w-5" /> : <Maximize className="h-5 w-5" />}
      </Button>
      
      <Button
        onClick={rotateScreen}
        size="icon"
        className="bg-gray-800/90 hover:bg-gray-700 text-white rounded-full w-12 h-12 shadow-lg backdrop-blur-sm"
        data-testid="button-rotate"
      >
        <RotateCw className="h-5 w-5" />
      </Button>
      
      {onToggleMute && (
        <Button
          onClick={onToggleMute}
          size="icon"
          className="bg-gray-800/90 hover:bg-gray-700 text-white rounded-full w-12 h-12 shadow-lg backdrop-blur-sm"
          data-testid="button-mute"
        >
          {isMuted ? <VolumeX className="h-5 w-5" /> : <Volume2 className="h-5 w-5" />}
        </Button>
      )}
    </div>
  );
}