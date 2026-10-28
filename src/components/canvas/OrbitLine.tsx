// src/components/canvas/OrbitLine.tsx
import { useMemo } from 'react';
import { Line } from '@react-three/drei';

interface OrbitLineProps {
  distance: number;
  color?: string;
  lineWidth?: number;
  opacity?: number;
}

export function OrbitLine({
  distance,
  color = '#38bdf8',
  lineWidth = 1.0,
  opacity = 0.25,
}: OrbitLineProps) {
  // Calcul d'un cercle filaire dans le plan X-Z avec 96 segments
  const points = useMemo(() => {
    const pts: [number, number, number][] = [];
    const segments = 96;
    for (let i = 0; i <= segments; i++) {
      const angle = (i / segments) * Math.PI * 2;
      pts.push([Math.cos(angle) * distance, 0, Math.sin(angle) * distance]);
    }
    return pts;
  }, [distance]);

  return (
    <Line
      points={points}
      color={color}
      lineWidth={lineWidth}
      transparent
      opacity={opacity}
    />
  );
}
