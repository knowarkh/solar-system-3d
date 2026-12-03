// src/components/canvas/AsteroidBelt.tsx
import { useEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';
import { useSolarStore } from '../../store/solarStore';
import { getVisualOrbitDistance, calculateOrbitalSpeed } from '../../utils/scale';

const ASTEROID_COUNT = 360;
// Ceinture principale astronomique : ~2,2 UA (330 M km) à ~3,35 UA (500 M km), entre Mars et Jupiter
const BELT_INNER_MILLION_KM = 330;
const BELT_OUTER_MILLION_KM = 500;
// Période képlérienne moyenne de la ceinture (~4,6 ans = 1680 jours)
const BELT_ORBITAL_PERIOD_DAYS = 1680;

// Objets statiques partagés pour l'initialisation des matrices (zéro allocation répétée)
const _dummy = new THREE.Object3D();
const _color = new THREE.Color();

interface AsteroidDescriptor {
  angle: number;
  tRadial: number;
  ySpread: number;
  rotX: number;
  rotY: number;
  rotZ: number;
  scaleX: number;
  scaleY: number;
  scaleZ: number;
  colorHex: string;
}

const ROCK_PALETTE = ['#64748b', '#78716c', '#94a3b8', '#a8a29e', '#57534e', '#8c7a6b'];

function generateAsteroids(count: number): AsteroidDescriptor[] {
  let seed = 424242;
  const rand = () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };

  const list: AsteroidDescriptor[] = [];
  for (let i = 0; i < count; i++) {
    // Distribution légèrement plus dense au cœur de la ceinture (moyenne de 2 tirages)
    const tRadial = (rand() + rand()) * 0.5;
    const baseScale = 0.14 + Math.pow(rand(), 2.2) * 0.36;

    list.push({
      angle: rand() * Math.PI * 2,
      tRadial,
      ySpread: (rand() - 0.5) * 2,
      rotX: rand() * Math.PI * 2,
      rotY: rand() * Math.PI * 2,
      rotZ: rand() * Math.PI * 2,
      // Échelles non uniformes pour un aspect rocheux irrégulier
      scaleX: baseScale * (0.75 + rand() * 0.6),
      scaleY: baseScale * (0.65 + rand() * 0.55),
      scaleZ: baseScale * (0.75 + rand() * 0.6),
      colorHex: ROCK_PALETTE[Math.floor(rand() * ROCK_PALETTE.length)],
    });
  }
  return list;
}

export function AsteroidBelt() {
  const meshRef = useRef<THREE.InstancedMesh>(null!);
  const scaleMode = useSolarStore((state) => state.scaleMode);
  const timeSpeed = useSolarStore((state) => state.timeSpeed);
  const isPaused = useSolarStore((state) => state.isPaused);

  const asteroids = useMemo(() => generateAsteroids(ASTEROID_COUNT), []);

  useEffect(() => {
    const mesh = meshRef.current;
    if (!mesh) return;

    const innerR = getVisualOrbitDistance(BELT_INNER_MILLION_KM, scaleMode);
    const outerR = getVisualOrbitDistance(BELT_OUTER_MILLION_KM, scaleMode);
    const verticalThickness = scaleMode === 'logarithmic' ? 2.4 : 4.2;
    const scaleFactor = scaleMode === 'logarithmic' ? 1.0 : 0.85;

    for (let i = 0; i < asteroids.length; i++) {
      const a = asteroids[i];
      const radius = innerR + a.tRadial * (outerR - innerR);
      const x = Math.cos(a.angle) * radius;
      const z = Math.sin(a.angle) * radius;
      const y = a.ySpread * verticalThickness;

      _dummy.position.set(x, y, z);
      _dummy.rotation.set(a.rotX, a.rotY, a.rotZ);
      _dummy.scale.set(
        a.scaleX * scaleFactor,
        a.scaleY * scaleFactor,
        a.scaleZ * scaleFactor
      );
      _dummy.updateMatrix();
      mesh.setMatrixAt(i, _dummy.matrix);

      _color.set(a.colorHex);
      mesh.setColorAt(i, _color);
    }

    mesh.instanceMatrix.needsUpdate = true;
    if (mesh.instanceColor) {
      mesh.instanceColor.needsUpdate = true;
    }
  }, [asteroids, scaleMode]);

  // 1 seule opération par frame : rotation globale de la ceinture autour du Soleil
  useFrame((_, delta) => {
    if (!meshRef.current || isPaused) return;
    const speed = calculateOrbitalSpeed(BELT_ORBITAL_PERIOD_DAYS, timeSpeed);
    meshRef.current.rotation.y += delta * speed;
  });

  return (
    <instancedMesh
      ref={meshRef}
      args={[undefined, undefined, ASTEROID_COUNT]}
      frustumCulled={false}
    >
      {/* Dodécaèdre ultra-léger (12 faces) : 360 astéroïdes en 1 seul draw call GPU */}
      <dodecahedronGeometry args={[1, 0]} />
      <meshStandardMaterial color="#ffffff" roughness={0.92} metalness={0.08} />
    </instancedMesh>
  );
}
