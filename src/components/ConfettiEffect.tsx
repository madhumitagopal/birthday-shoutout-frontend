import { useEffect } from 'react';
import confetti from 'canvas-confetti';

interface ConfettiEffectProps {
  trigger?: boolean;
  duration?: number;
}

export const ConfettiEffect = ({ trigger = true, duration = 3000 }: ConfettiEffectProps) => {
  useEffect(() => {
    if (!trigger) return;

    const endTime = Date.now() + duration;

    const runConfetti = () => {
      confetti({
        particleCount: 50,
        spread: 70,
        origin: { y: 0.6 },
        colors: ['#9333ea', '#ec4899', '#f59e0b', '#10b981', '#3b82f6'],
      });

      if (Date.now() < endTime) {
        requestAnimationFrame(runConfetti);
      }
    };

    // Initial burst
    confetti({
      particleCount: 100,
      spread: 100,
      origin: { y: 0.6 },
      colors: ['#9333ea', '#ec4899', '#f59e0b', '#10b981', '#3b82f6'],
    });

    // Continuous smaller bursts
    runConfetti();

    return () => {
      confetti.reset();
    };
  }, [trigger, duration]);

  return null;
};