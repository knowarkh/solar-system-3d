// src/components/canvas/OrbitLine.tsx
import { useMemo } from 'react';
import { Line } from '@react-three/drei';
import { setOrbitalPosition } from '../../utils/scale';

interface OrbitLineProps {
  distance: number;
  inclinationDeg?: number;
  ascendingNodeDeg?: number;
  color?: string;
  lineWidth?: number;
  opacity?: number;
}

export function OrbitLine({
  distance,
  inclinationDeg = 0,
  ascendingNodeDeg = 0,
  color = '#38bdf8',
  lineWidth = 1.0,
  opacity = 0.25,
}: OrbitLineProps) {
  // Calcul du cercle orbital (plat en Ergonomique, incliné par rapport à l'écliptique en Réelle)
  const points = useMemo(() => {
    const pts: [number, number, number][] = [];
    const segments = 96;
    const inclinationRad = (inclinationDeg * Math.PI) / 180;
    const ascendingNodeRad = (ascendingNodeDeg * Math.PI) / 180;
    const tmp = {
      x: 0,
      y: 0,
      z: 0,
      set(x: number, y: number, z: number) {
        this.x = x;
        this.y = y;
        this.z = z;
      },
    };
    for (let i = 0; i <= segments; i++) {
      const angle = (i / segments) * Math.PI * 2;
      setOrbitalPosition(distance, angle, inclinationRad, ascendingNodeRad, tmp);
      pts.push([tmp.x, tmp.y, tmp.z]);
    }
    return pts;
  }, [distance, inclinationDeg, ascendingNodeDeg]);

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
