// src/components/canvas/Sun.tsx
import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';
import { SUN_DATA } from '../../data/planets';
import { getVisualRadius, calculateRotationSpeed } from '../../utils/scale';
import { useSolarStore } from '../../store/solarStore';
import { registerCelestialBody, unregisterCelestialBody } from '../../utils/celestialRegistry';
import { setPointerCursor, resetPointerCursor } from '../../utils/cursor';

export function Sun() {
  const sunGroupRef = useRef<THREE.Group>(null!);
  const meshRef = useRef<THREE.Mesh>(null!);
  const glowRef = useRef<THREE.Mesh>(null!);
  
  const scaleMode = useSolarStore((state) => state.scaleMode);
  const timeSpeed = useSolarStore((state) => state.timeSpeed);
  const isPaused = useSolarStore((state) => state.isPaused);
  const setSelectedPlanetId = useSolarStore((state) => state.setSelectedPlanetId);
  const isSelected = useSolarStore((state) => state.selectedPlanetId === 'sun');

  const radius = getVisualRadius(SUN_DATA.radiusKm, true, scaleMode);
  const rotSpeed = calculateRotationSpeed(SUN_DATA.rotationPeriodHours, timeSpeed);

  useEffect(() => {
    if (sunGroupRef.current) {
      registerCelestialBody('sun', sunGroupRef.current);
    }
    return () => {
      unregisterCelestialBody('sun');
    };
  }, []);

  useFrame((_, delta) => {
    if (!isPaused && meshRef.current) {
      meshRef.current.rotation.y += delta * rotSpeed;
    }
    if (glowRef.current) {
      // Légère pulsation vivante de la couronne solaire
      const time = performance.now() * 0.0015;
      const scale = 1 + Math.sin(time) * 0.02;
      glowRef.current.scale.set(scale, scale, scale);
    }
  }, -3);

  return (
    <group ref={sunGroupRef} position={[0, 0, 0]}>
      {/* Source lumineuse ponctuelle centrale illuminant toutes les planètes */}
      <pointLight
        color="#FFF6D5"
        intensity={modeIntensity(scaleMode)}
        distance={2500}
        decay={1.2}
      />

      {/* Sphère principale du Soleil */}
      <mesh
        ref={meshRef}
        onPointerOver={(e) => {
          e.stopPropagation();
          setPointerCursor();
        }}
        onPointerOut={resetPointerCursor}
        onClick={(e) => {
          e.stopPropagation();
          setSelectedPlanetId('sun');
        }}
      >
        <sphereGeometry args={[radius, 32, 32]} />
        <meshBasicMaterial color={SUN_DATA.color} />
      </mesh>

      {/* Halo d'aura / couronne solaire */}
      <mesh ref={glowRef}>
        <sphereGeometry args={[radius * 1.18, 32, 32]} />
        <meshBasicMaterial
          color="#FF9500"
          transparent
          opacity={0.3}
          blending={THREE.AdditiveBlending}
          side={THREE.BackSide}
        />
      </mesh>

      {/* Bague de sélection active */}
      {isSelected && (
        <mesh rotation={[-Math.PI / 2, 0, 0]}>
          <ringGeometry args={[radius * 1.3, radius * 1.38, 48]} />
          <meshBasicMaterial color="#38bdf8" transparent opacity={0.8} side={THREE.DoubleSide} />
        </mesh>
      )}
    </group>
  );
}

function modeIntensity(scaleMode: string): number {
  return scaleMode === 'logarithmic' ? 4500 : 12000;
}
