// src/components/canvas/Moon.tsx
import { useEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';
import { Billboard, Line, Text } from '@react-three/drei';
import type { MoonData } from '../../types/solar';
import {
  getVisualMoonRadius,
  getVisualMoonOrbitDistance,
  calculateMoonOrbitalSpeed,
} from '../../utils/scale';
import { useSolarStore } from '../../store/solarStore';
import { registerCelestialBody, unregisterCelestialBody } from '../../utils/celestialRegistry';
import { setPointerCursor, resetPointerCursor } from '../../utils/cursor';

interface MoonProps {
  moon: MoonData;
  index: number;
  parentRadiusKm: number;
  parentVisualRadius: number;
  parentHasRings: boolean;
}

export function Moon({
  moon,
  index,
  parentRadiusKm,
  parentVisualRadius,
  parentHasRings,
}: MoonProps) {
  const moonGroupRef = useRef<THREE.Group>(null!);
  // Angle initial réparti harmonieusement autour de la planète hôte
  const angleRef = useRef<number>((index * Math.PI * 2) / 3 + 0.6);

  const timeSpeed = useSolarStore((state) => state.timeSpeed);
  const isPaused = useSolarStore((state) => state.isPaused);
  const showOrbits = useSolarStore((state) => state.showOrbits);
  const selectedPlanetId = useSolarStore((state) => state.selectedPlanetId);
  const setSelectedPlanetId = useSolarStore((state) => state.setSelectedPlanetId);

  const isSelected = selectedPlanetId === moon.id;
  const moonRadius = getVisualMoonRadius(moon.radiusKm, parentRadiusKm, parentVisualRadius);
  const hitboxRadius = Math.max(moonRadius * 2.4, 0.85);
  const orbitRadius = getVisualMoonOrbitDistance(index, parentVisualRadius, parentHasRings);

  // Tracé orbital circulaire léger (Line2 via Drei) en mémoire mémoïsée
  const orbitPoints = useMemo(() => {
    const segments = 64;
    const pts: [number, number, number][] = [];
    for (let i = 0; i <= segments; i++) {
      const theta = (i / segments) * Math.PI * 2;
      pts.push([Math.cos(theta) * orbitRadius, 0, Math.sin(theta) * orbitRadius]);
    }
    return pts;
  }, [orbitRadius]);

  // Enregistrement dans le registre 3D pour la poursuite cinématique FocusController
  useEffect(() => {
    if (moonGroupRef.current) {
      // Positionner immédiatement avant la première frame pour éviter un saut à (0,0,0)
      moonGroupRef.current.position.set(
        Math.cos(angleRef.current) * orbitRadius,
        0,
        -Math.sin(angleRef.current) * orbitRadius
      );
      registerCelestialBody(moon.id, moonGroupRef.current);
    }
    return () => {
      unregisterCelestialBody(moon.id);
      resetPointerCursor();
    };
  }, [moon.id, orbitRadius]);

  // Priority -3 : synchronisé avec Planet.useFrame, avant FocusController (-2)
  useFrame((_, delta) => {
    if (!moonGroupRef.current) return;

    if (!isPaused) {
      const speed = calculateMoonOrbitalSpeed(moon.orbitalPeriodDays, timeSpeed);
      angleRef.current += delta * speed;
    }

    const x = Math.cos(angleRef.current) * orbitRadius;
    const z = -Math.sin(angleRef.current) * orbitRadius;
    moonGroupRef.current.position.set(x, 0, z);
  }, -3);

  return (
    <group>
      {/* Orbite locale de la lune autour de sa planète hôte */}
      {showOrbits && (
        <Line
          points={orbitPoints}
          color={isSelected ? '#38bdf8' : '#64748b'}
          lineWidth={isSelected ? 1.4 : 0.8}
          transparent
          opacity={isSelected ? 0.75 : 0.35}
        />
      )}

      {/* Corps de la lune en révolution */}
      <group ref={moonGroupRef}>
        {/* Hitbox tactile élargie invisible (low-poly 10×10) */}
        <mesh
          onPointerOver={(e) => {
            e.stopPropagation();
            setPointerCursor();
          }}
          onPointerOut={resetPointerCursor}
          onClick={(e) => {
            e.stopPropagation();
            setSelectedPlanetId(moon.id);
          }}
        >
          <sphereGeometry args={[hitboxRadius, 10, 10]} />
          <meshBasicMaterial transparent opacity={0} depthWrite={false} />
        </mesh>

        <mesh
          onClick={(e) => {
            e.stopPropagation();
            setSelectedPlanetId(moon.id);
          }}
        >
          {/* Budget polygonal mobile : 20×20 segments (< plafond 32) */}
          <sphereGeometry args={[moonRadius, 20, 20]} />
          <meshStandardMaterial
            color={moon.color}
            roughness={0.85}
            metalness={0.05}
          />
        </mesh>

        {/* Anneau de sélection active */}
        {isSelected && (
          <mesh rotation={[-Math.PI / 2, 0, 0]}>
            <ringGeometry args={[moonRadius * 1.45, moonRadius * 1.65, 32]} />
            <meshBasicMaterial
              color="#38bdf8"
              transparent
              opacity={0.85}
              side={THREE.DoubleSide}
            />
          </mesh>
        )}

        {/* Étiquette cliquable orientée caméra */}
        <Billboard position={[0, moonRadius + Math.max(0.35, moonRadius * 0.6), 0]}>
          <Text
            fontSize={Math.max(0.35, parentVisualRadius * 0.14)}
            color={isSelected ? '#38bdf8' : '#cbd5e1'}
            anchorX="center"
            anchorY="bottom"
            outlineWidth={0.04}
            outlineColor="#090d16"
            onPointerOver={(e) => {
              e.stopPropagation();
              setPointerCursor();
            }}
            onPointerOut={resetPointerCursor}
            onClick={(e) => {
              e.stopPropagation();
              setSelectedPlanetId(moon.id);
            }}
          >
            {moon.name}
          </Text>
        </Billboard>
      </group>
    </group>
  );
}
