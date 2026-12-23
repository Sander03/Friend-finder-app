import { useFocusEffect } from 'expo-router';
import { useCallback, useRef, useState } from 'react';
import { angleBetween, smoothHeading } from '../lib/geo';
import { watchHeading } from '../lib/location';

const SETTLED_DEG = 0.3;

export function useHeading(): number | null {
  const [heading, setHeading] = useState<number | null>(null);
  const shown = useRef<number | null>(null);

  useFocusEffect(
    useCallback(() => {
      let target = 0;
      let frame: number | null = null;
      let previous = 0;

      const step = () => {
        const now = Date.now();
        const next = smoothHeading(shown.current ?? target, target, now - previous);
        previous = now;
        shown.current = next;
        setHeading(next);
        frame = Math.abs(angleBetween(next, target)) > SETTLED_DEG ? requestAnimationFrame(step) : null;
      };

      const stopWatching = watchHeading((degrees) => {
        target = degrees;
        if (frame !== null) return;
        previous = Date.now();
        frame = requestAnimationFrame(step);
      });

      return () => {
        stopWatching();
        if (frame !== null) cancelAnimationFrame(frame);
      };
    }, []),
  );

  return heading;
}
