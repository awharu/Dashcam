import { useCallback, useRef } from "react";

export function useAudioAlerts() {
  const audioContextRef = useRef<AudioContext | null>(null);

  const initAudioContext = useCallback(() => {
    if (!audioContextRef.current) {
      try {
        audioContextRef.current = new (window.AudioContext || (window as any).webkitAudioContext)();
      } catch (error) {
        console.error('Failed to create audio context:', error);
      }
    }
  }, []);

  const playBeep = useCallback((frequency: number, duration: number, volume = 0.3) => {
    initAudioContext();
    
    if (!audioContextRef.current) return;

    try {
      const oscillator = audioContextRef.current.createOscillator();
      const gainNode = audioContextRef.current.createGain();

      oscillator.connect(gainNode);
      gainNode.connect(audioContextRef.current.destination);

      oscillator.frequency.value = frequency;
      oscillator.type = 'sine';

      gainNode.gain.setValueAtTime(0, audioContextRef.current.currentTime);
      gainNode.gain.linearRampToValueAtTime(volume, audioContextRef.current.currentTime + 0.01);
      gainNode.gain.linearRampToValueAtTime(0, audioContextRef.current.currentTime + duration);

      oscillator.start(audioContextRef.current.currentTime);
      oscillator.stop(audioContextRef.current.currentTime + duration);
    } catch (error) {
      console.error('Failed to play audio alert:', error);
    }
  }, [initAudioContext]);

  const playAlert = useCallback(() => {
    // Play a distinctive alert pattern
    playBeep(800, 0.2, 0.3);
    setTimeout(() => playBeep(1000, 0.2, 0.3), 250);
    setTimeout(() => playBeep(800, 0.2, 0.3), 500);
  }, [playBeep]);

  const playWarning = useCallback(() => {
    // Play a softer warning tone
    playBeep(600, 0.3, 0.2);
  }, [playBeep]);

  const playSuccess = useCallback(() => {
    // Play a success notification
    playBeep(523, 0.15, 0.2); // C5
    setTimeout(() => playBeep(659, 0.15, 0.2), 150); // E5
    setTimeout(() => playBeep(784, 0.3, 0.2), 300); // G5
  }, [playBeep]);

  return {
    playAlert,
    playWarning,
    playSuccess,
    playBeep,
  };
}
