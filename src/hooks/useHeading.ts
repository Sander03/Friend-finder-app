import { useFocusEffect } from 'expo-router';
import { useCallback, useState } from 'react';
import { watchHeading } from '../lib/location';

export function useHeading(): number | null {
  const [heading, setHeading] = useState<number | null>(null);
  useFocusEffect(useCallback(() => watchHeading((degrees) => setHeading(Math.round(degrees) % 360)), []));
  return heading;
}
