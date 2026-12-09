// src/components/canvas/Planet.tsx
import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';
import { Billboard, Text } from '@react-three/drei';
import type { CelestialBody } from '../../types/solar';
import {
  getVisualRadius,
  getVisualOrbitDistance,
  calculateOrbitalSpeed,
  calculateRotationSpeed,
  setOrbitalPosition,
} from '../../utils/scale';
import { useSolarStore } from '../../store/solarStore';
import { registerCelestialBody, unregisterCelestialBody } from '../../utils/celestialRegistry';
import { setPointerCursor, resetPointerCursor } from '../../utils/cursor';
import { Moon } from './Moon';

// Fonction d'angle initial déterministe et pure (conforme React 19)
function getInitialAngle(planet: CelestialBody): number {
  if (planet.initialAngleDeg !== undefined) {
    return (planet.initialAngleDeg * Math.PI) / 180;
  }
  let hash = 0;
  for (let i = 0; i < planet.id.length; i++) {
    hash = (hash << 5) - hash + planet.id.charCodeAt(i);
  }
  return Math.abs(hash % 360) * (Math.PI / 180);
}

interface PlanetProps {
  planet: CelestialBody;
}

export function Planet({ planet }: PlanetProps) {
  // Références Three.js directes pour la boucle useFrame (zéro allocation, zéro re-render React)
  const planetGroupRef = useRef<THREE.Group>(null!);
  const meshRef = useRef<THREE.Mesh>(null!);
  const angleRef = useRef<number>(getInitialAngle(planet)); // Angle initial déterministe et pur

  const scaleMode = useSolarStore((state) => state.scaleMode);
  const timeSpeed = useSolarStore((state) => state.timeSpeed);
  const isPaused = useSolarStore((state) => state.isPaused);
  const selectedPlanetId = useSolarStore((state) => state.selectedPlanetId);
  const setSelectedPlanetId = useSolarStore((state) => state.setSelectedPlanetId);

  const isSelected = selectedPlanetId === planet.id;
  const isMoonSelected = Boolean(planet.moons?.some((m) => m.id === selectedPlanetId));
  const showMoons = (isSelected || isMoonSelected) && Boolean(planet.moons?.length);
  const radius = getVisualRadius(planet.radiusKm, false, scaleMode);
  const hitboxRadius = Math.max(radius * 1.8, scaleMode === 'logarithmic' ? 3.2 : 1.8);
  const orbitDistance = getVisualOrbitDistance(planet.orbitDistanceMillionKm, scaleMode);
  const axialTiltRad = (planet.axialTiltDeg * Math.PI) / 180;
  const inclinationRad = scaleMode === 'real' ? (planet.orbitalInclinationDeg * Math.PI) / 180 : 0;
  const ascendingNodeRad = scaleMode === 'real' ? (planet.ascendingNodeDeg * Math.PI) / 180 : 0;

  useEffect(() => {
    if (planetGroupRef.current) {
      setOrbitalPosition(
        orbitDistance,
        angleRef.current,
        inclinationRad,
        ascendingNodeRad,
        planetGroupRef.current.position
      );
      registerCelestialBody(planet.id, planetGroupRef.current);
    }
    return () => {
      unregisterCelestialBody(planet.id);
    };
  }, [planet.id, orbitDistance, inclinationRad, ascendingNodeRad]);

  useFrame((_, delta) => {
    if (!planetGroupRef.current) return;

    // 1. Révolution orbitale trigonométrique antihoraire (vue du pôle Nord écliptique +Y)
    if (!isPaused) {
      const orbSpeed = calculateOrbitalSpeed(planet.orbitalPeriodDays, timeSpeed);
      angleRef.current += delta * orbSpeed;

      setOrbitalPosition(
        orbitDistance,
        angleRef.current,
        inclinationRad,
        ascendingNodeRad,
        planetGroupRef.current.position
      );

      // 2. Rotation propre sur l'axe polaire (convention UAI : une obliquité > 90° encode déjà le sens rétrograde)
      if (meshRef.current) {
        const effectiveRotationHours =
          planet.axialTiltDeg > 90
            ? Math.abs(planet.rotationPeriodHours)
            : planet.rotationPeriodHours;
        const rotSpeed = calculateRotationSpeed(effectiveRotationHours, timeSpeed);
        meshRef.current.rotation.y += delta * rotSpeed;
      }
    } else {
      // Maintenir la position même en pause si le mode d'échelle a changé
      setOrbitalPosition(
        orbitDistance,
        angleRef.current,
        inclinationRad,
        ascendingNodeRad,
        planetGroupRef.current.position
      );
    }
  }, -3);

  return (
    <group ref={planetGroupRef}>
      {/* Hitbox sphérique élargie invisible (raycastable au doigt sur mobile, low-poly 12×12) */}
      <mesh
        onPointerOver={(e) => {
          e.stopPropagation();
          setPointerCursor();
        }}
        onPointerOut={resetPointerCursor}
        onClick={(e) => {
          e.stopPropagation();
          setSelectedPlanetId(planet.id);
        }}
      >
        <sphereGeometry args={[hitboxRadius, 12, 12]} />
        <meshBasicMaterial transparent opacity={0} depthWrite={false} />
      </mesh>

      {/* Sous-groupe appliquant l'inclinaison axiale astronomique */}
      <group rotation={[0, 0, axialTiltRad]}>
        {/* Maillage de la planète */}
        <mesh
          ref={meshRef}
          onClick={(e) => {
            e.stopPropagation();
            setSelectedPlanetId(planet.id);
          }}
        >
          {/* Règle WebGL mobile : sphères limitées à 32 segments */}
          <sphereGeometry args={[radius, 32, 32]} />
          <meshStandardMaterial
            color={planet.color}
            roughness={0.7}
            metalness={0.1}
          />
        </mesh>

        {/* Anneaux spécifiques pour Saturne */}
        {planet.hasRings && (
          <mesh rotation={[-Math.PI / 2, 0, 0]}>
            <ringGeometry args={[radius * 1.4, radius * 2.3, 48]} />
            <meshStandardMaterial
              color="#d4b483"
              side={THREE.DoubleSide}
              transparent
              opacity={0.7}
              roughness={0.8}
            />
          </mesh>
        )}
      </group>

      {/* Anneau indicateur de sélection active */}
      {isSelected && (
        <mesh rotation={[-Math.PI / 2, 0, 0]}>
          <ringGeometry args={[radius * 1.35, radius * 1.48, 48]} />
          <meshBasicMaterial color="#38bdf8" transparent opacity={0.85} side={THREE.DoubleSide} />
        </mesh>
      )}

      {/* Satellites naturels majeurs (affichés à la demande lors du focus pour 0 surcoût en vue globale) */}
      {showMoons &&
        planet.moons?.map((moon, idx) => (
          <Moon
            key={moon.id}
            moon={moon}
            index={idx}
            parentRadiusKm={planet.radiusKm}
            parentVisualRadius={radius}
            parentHasRings={Boolean(planet.hasRings)}
          />
        ))}

      {/* Étiquette textuelle cliquable toujours orientée face à la caméra */}
      <Billboard position={[0, radius + 1.2, 0]}>
        <Text
          fontSize={1.1}
          color={isSelected ? '#38bdf8' : '#e2e8f0'}
          anchorX="center"
          anchorY="bottom"
          outlineWidth={0.08}
          outlineColor="#090d16"
          onPointerOver={(e) => {
            e.stopPropagation();
            setPointerCursor();
          }}
          onPointerOut={resetPointerCursor}
          onClick={(e) => {
            e.stopPropagation();
            setSelectedPlanetId(planet.id);
          }}
        >
          {planet.name}
        </Text>
      </Billboard>
    </group>
  );
}
