// src/components/canvas/MissionProbe.tsx
import { useEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';
import { Billboard, Line, Text } from '@react-three/drei';
import type { SpaceMission } from '../../types/mission';
import { PLANETS_DATA } from '../../data/planets';
import {
  createMissionCurve,
  getMissionRegistryId,
  projectWaypointToVector3,
} from '../../utils/trajectories';
import { getVisualRadius } from '../../utils/scale';
import { useSolarStore } from '../../store/solarStore';
import {
  getCelestialBodyPosition,
  registerCelestialBody,
  unregisterCelestialBody,
} from '../../utils/celestialRegistry';
import { SpacecraftModel } from './SpacecraftModel';
import { setPointerCursor, resetPointerCursor } from '../../utils/cursor';

// Vecteurs réutilisés dans useFrame (zéro allocation / zéro Garbage Collection)
const _anchorPos = new THREE.Vector3();
const _radialDir = new THREE.Vector3();

interface MissionProbeProps {
  mission: SpaceMission;
}

export function MissionProbe({ mission }: MissionProbeProps) {
  const scaleMode = useSolarStore((state) => state.scaleMode);
  const selectedPlanetId = useSolarStore((state) => state.selectedPlanetId);
  const selectedMissionId = useSolarStore((state) => state.selectedMissionId);
  const setSelectedMissionId = useSolarStore((state) => state.setSelectedMissionId);
  const isPaused = useSolarStore((state) => state.isPaused);
  const timeSpeed = useSolarStore((state) => state.timeSpeed);

  const isSelected = selectedMissionId === mission.id;
  const registryId = getMissionRegistryId(mission.id);

  const probeGroupRef = useRef<THREE.Group>(null!);
  const modelSpinRef = useRef<THREE.Group>(null!);
  const anchorGroupRef = useRef<THREE.Group>(null!);
  const haloAngleRef = useRef<number>(0);

  const isHeliocentric = mission.anchorMode === 'heliocentric';

  // 1. Spline Catmull-Rom pour les missions interplanétaires héliocentriques
  const curve = useMemo(() => {
    if (!isHeliocentric || mission.waypoints.length < 2) return null;
    return createMissionCurve(mission.waypoints, scaleMode);
  }, [isHeliocentric, mission.waypoints, scaleMode]);

  const linePoints = useMemo(() => {
    if (!curve) return [];
    return curve.getPoints(96).map((p) => [p.x, p.y, p.z] as [number, number, number]);
  }, [curve]);

  const waypointPositions = useMemo(() => {
    if (!isHeliocentric) return [];
    return mission.waypoints.map((wp) => projectWaypointToVector3(wp, scaleMode));
  }, [isHeliocentric, mission.waypoints, scaleMode]);

  const heliocentricProbePos = useMemo(() => {
    if (!curve) return new THREE.Vector3();
    return curve.getPointAt(mission.currentProgressT);
  }, [curve, mission.currentProgressT]);

  // 2. Géométries locales pour les missions ancrées sur une planète (JWST, Perseverance, Artemis III)
  const targetPlanet = useMemo(
    () => PLANETS_DATA.find((p) => p.id === mission.primaryTarget),
    [mission.primaryTarget]
  );

  const parentVisualRadius = useMemo(() => {
    if (!targetPlanet) return 2;
    return getVisualRadius(targetPlanet.radiusKm, false, scaleMode);
  }, [targetPlanet, scaleMode]);

  // Arc de transit Terre -> Lune pour Artemis III (coordonnées locales autour de la Terre)
  const lunarTransitPoints = useMemo(() => {
    if (mission.anchorMode !== 'lunar_transit') return [];
    const rEnd = parentVisualRadius * 1.65;
    const pts: [number, number, number][] = [];
    const segments = 32;
    for (let i = 0; i <= segments; i++) {
      const t = i / segments;
      const angle = t * Math.PI * 0.85;
      const dist = parentVisualRadius * 1.05 + (rEnd - parentVisualRadius * 1.05) * t;
      const yArc = Math.sin(t * Math.PI) * parentVisualRadius * 0.45;
      pts.push([Math.cos(angle) * dist, yArc, Math.sin(angle) * dist]);
    }
    return pts;
  }, [mission.anchorMode, parentVisualRadius]);

  // Axe Terre -> L2 et orbite de halo pour JWST (en repère local orienté radialement)
  const l2TetherPoints = useMemo<[number, number, number][]>(() => {
    if (mission.anchorMode !== 'lagrange_l2') return [];
    return [
      [0, 0, parentVisualRadius * 1.05],
      [0, 0, parentVisualRadius * 2.6],
    ];
  }, [mission.anchorMode, parentVisualRadius]);

  const l2HaloPoints = useMemo<[number, number, number][]>(() => {
    if (mission.anchorMode !== 'lagrange_l2') return [];
    const l2Dist = parentVisualRadius * 2.6;
    const haloRadius = parentVisualRadius * 0.38;
    const pts: [number, number, number][] = [];
    const segments = 32;
    for (let i = 0; i <= segments; i++) {
      const a = (i / segments) * Math.PI * 2;
      pts.push([Math.cos(a) * haloRadius, Math.sin(a) * haloRadius, l2Dist]);
    }
    return pts;
  }, [mission.anchorMode, parentVisualRadius]);

  // Tige de surface verticale pour Perseverance sur Mars
  const surfacePinPoints = useMemo<[number, number, number][]>(() => {
    if (mission.anchorMode !== 'surface') return [];
    return [
      [0, parentVisualRadius * 0.98, 0],
      [0, parentVisualRadius * 1.38, 0],
    ];
  }, [mission.anchorMode, parentVisualRadius]);

  // Initialisation immédiate (zéro flash à (0,0,0) sur la frame 0) & enregistrement registre 3D
  useEffect(() => {
    if (probeGroupRef.current) {
      if (isHeliocentric) {
        probeGroupRef.current.position.copy(heliocentricProbePos);
      } else {
        const livePos = getCelestialBodyPosition(mission.primaryTarget, _anchorPos);
        if (livePos) {
          if (anchorGroupRef.current) {
            anchorGroupRef.current.position.copy(_anchorPos);
          }
          if (mission.anchorMode === 'lagrange_l2') {
            _radialDir.copy(_anchorPos).normalize();
            const l2Dist = parentVisualRadius * 2.6;
            probeGroupRef.current.position.set(
              _anchorPos.x + _radialDir.x * l2Dist,
              0,
              _anchorPos.z + _radialDir.z * l2Dist
            );
          } else if (mission.anchorMode === 'surface') {
            probeGroupRef.current.position.set(
              _anchorPos.x,
              _anchorPos.y + parentVisualRadius * 1.42,
              _anchorPos.z
            );
          } else if (mission.anchorMode === 'lunar_transit') {
            const rEnd = parentVisualRadius * 1.65;
            const t = mission.currentProgressT;
            const angle = t * Math.PI * 0.85;
            const dist = parentVisualRadius * 1.05 + (rEnd - parentVisualRadius * 1.05) * t;
            const yArc = Math.sin(t * Math.PI) * parentVisualRadius * 0.45;
            probeGroupRef.current.position.set(
              _anchorPos.x + Math.cos(angle) * dist,
              _anchorPos.y + yArc,
              _anchorPos.z + Math.sin(angle) * dist
            );
          }
        }
      }
      registerCelestialBody(registryId, probeGroupRef.current);
    }
    return () => {
      unregisterCelestialBody(registryId);
      resetPointerCursor();
    };
  }, [
    registryId,
    isHeliocentric,
    heliocentricProbePos,
    mission.primaryTarget,
    mission.anchorMode,
    mission.currentProgressT,
    parentVisualRadius,
  ]);

  // Priority -2.5 : exécuté APRÈS Planet (-3) et AVANT FocusController (-2)
  useFrame((_, delta) => {
    // Dérive d'attitude douce autour de l'axe Y (plus réaliste qu'une culbute de cube)
    if (modelSpinRef.current && !isPaused) {
      modelSpinRef.current.rotation.y += delta * 0.55;
    }

    if (isHeliocentric || !probeGroupRef.current) return;

    const livePos = getCelestialBodyPosition(mission.primaryTarget, _anchorPos);
    if (!livePos) return;

    if (anchorGroupRef.current) {
      anchorGroupRef.current.position.copy(_anchorPos);
      if (mission.anchorMode === 'lagrange_l2') {
        // Orienter l'axe +Z local vers l'extérieur (prolongement Soleil -> Terre -> L2)
        anchorGroupRef.current.rotation.y = Math.atan2(_anchorPos.x, _anchorPos.z);
      }
    }

    if (mission.anchorMode === 'lagrange_l2') {
      _radialDir.copy(_anchorPos).normalize();
      if (!isPaused) {
        haloAngleRef.current += delta * Math.min(timeSpeed, 5) * 1.1;
      }
      const l2Dist = parentVisualRadius * 2.6;
      const haloRadius = parentVisualRadius * 0.38;
      const perpX = -_radialDir.z;
      const perpZ = _radialDir.x;

      probeGroupRef.current.position.set(
        _anchorPos.x + _radialDir.x * l2Dist + perpX * Math.cos(haloAngleRef.current) * haloRadius,
        Math.sin(haloAngleRef.current) * haloRadius,
        _anchorPos.z + _radialDir.z * l2Dist + perpZ * Math.cos(haloAngleRef.current) * haloRadius
      );
    } else if (mission.anchorMode === 'surface') {
      probeGroupRef.current.position.set(
        _anchorPos.x,
        _anchorPos.y + parentVisualRadius * 1.42,
        _anchorPos.z
      );
    } else if (mission.anchorMode === 'lunar_transit') {
      const rEnd = parentVisualRadius * 1.65;
      const t = mission.currentProgressT;
      const angle = t * Math.PI * 0.85;
      const dist = parentVisualRadius * 1.05 + (rEnd - parentVisualRadius * 1.05) * t;
      const yArc = Math.sin(t * Math.PI) * parentVisualRadius * 0.45;
      probeGroupRef.current.position.set(
        _anchorPos.x + Math.cos(angle) * dist,
        _anchorPos.y + yArc,
        _anchorPos.z + Math.sin(angle) * dist
      );
    }
  }, -2.5);

  const modelScale = isHeliocentric ? (isSelected ? 2.4 : 1.75) : isSelected ? 0.95 : 0.72;
  const hitboxRadius = Math.max(modelScale * 1.9, isHeliocentric ? 3.8 : 1.4);
  const ringRadius = isHeliocentric ? (isSelected ? 2.8 : 2.1) : 1.05;
  const labelSize = isHeliocentric ? 1.3 : 0.6;
  const isHostPlanetFocused =
    selectedPlanetId === mission.primaryTarget ||
    Boolean(targetPlanet?.moons?.some((m) => m.id === selectedPlanetId));
  // Labels dynamiques : les sondes locales (JWST, Perseverance, Artemis III) n'encombrent pas la vue globale
  const showLabel = isHeliocentric || isSelected || isHostPlanetFocused;

  return (
    <group>
      {/* 1. Trajectoire spline Catmull-Rom (missions interplanétaires) */}
      {isHeliocentric && linePoints.length > 1 && (
        <Line
          points={linePoints}
          color={mission.color}
          lineWidth={isSelected ? 2.6 : 1.5}
          dashed={mission.status === 'future'}
          dashSize={3.5}
          gapSize={2.2}
          transparent
          opacity={isSelected ? 0.95 : 0.6}
        />
      )}

      {/* Jalons d'assistance gravitationnelle affichés lorsque la mission est sélectionnée */}
      {isHeliocentric &&
        isSelected &&
        waypointPositions.map((pos, idx) => (
          <mesh key={`${mission.id}-wp-${idx}`} position={[pos.x, pos.y, pos.z]}>
            <sphereGeometry args={[0.55, 12, 12]} />
            <meshBasicMaterial color={mission.color} />
          </mesh>
        ))}

      {/* 2. Repères locaux ancrés sur la planète hôte (L2, surface Mars, transit lunaire) */}
      {!isHeliocentric && (
        <group ref={anchorGroupRef}>
          {mission.anchorMode === 'lunar_transit' && lunarTransitPoints.length > 1 && (
            <Line
              points={lunarTransitPoints}
              color={mission.color}
              lineWidth={isSelected ? 2.2 : 1.4}
              dashed
              dashSize={0.5}
              gapSize={0.35}
              transparent
              opacity={isSelected ? 0.95 : 0.65}
            />
          )}

          {mission.anchorMode === 'lagrange_l2' && l2TetherPoints.length > 1 && (
            <>
              <Line
                points={l2TetherPoints}
                color={mission.color}
                lineWidth={1.2}
                dashed
                dashSize={0.4}
                gapSize={0.3}
                transparent
                opacity={isSelected ? 0.85 : 0.45}
              />
              <Line
                points={l2HaloPoints}
                color={mission.color}
                lineWidth={isSelected ? 1.8 : 1.1}
                transparent
                opacity={isSelected ? 0.9 : 0.55}
              />
            </>
          )}

          {mission.anchorMode === 'surface' && surfacePinPoints.length > 1 && (
            <Line
              points={surfacePinPoints}
              color={mission.color}
              lineWidth={1.6}
              transparent
              opacity={0.85}
            />
          )}
        </group>
      )}

      {/* 3. Modèle 3D procédural cliquable de l'engin spatial */}
      <group
        ref={probeGroupRef}
        position={
          isHeliocentric
            ? [heliocentricProbePos.x, heliocentricProbePos.y, heliocentricProbePos.z]
            : [0, 0, 0]
        }
        onPointerOver={(e) => {
          e.stopPropagation();
          setPointerCursor();
        }}
        onPointerOut={resetPointerCursor}
        onClick={(e) => {
          e.stopPropagation();
          setSelectedMissionId(mission.id);
        }}
      >
        {/* Hitbox sphérique élargie invisible pour faciliter la sélection tactile sur mobile */}
        <mesh>
          <sphereGeometry args={[hitboxRadius, 10, 10]} />
          <meshBasicMaterial transparent opacity={0} depthWrite={false} />
        </mesh>

        <group ref={modelSpinRef}>
          <SpacecraftModel type={mission.type} color={mission.color} scale={modelScale} />
        </group>

        {/* Anneau de halo de sélection active */}
        {isSelected && (
          <mesh rotation={[-Math.PI / 2, 0, 0]}>
            <ringGeometry args={[ringRadius, ringRadius * 1.18, 28]} />
            <meshBasicMaterial
              color={mission.color}
              transparent
              opacity={0.85}
              side={THREE.DoubleSide}
            />
          </mesh>
        )}

        {/* Étiquette dynamique cliquable toujours orientée face caméra */}
        {showLabel && (
          <Billboard position={[0, modelScale * 0.95 + (isHeliocentric ? 1.2 : 0.65), 0]}>
            <Text
              fontSize={labelSize}
              color={isSelected ? '#ffffff' : mission.color}
              anchorX="center"
              anchorY="bottom"
              outlineWidth={0.07}
              outlineColor="#090d16"
            >
              {mission.name}
            </Text>
          </Billboard>
        )}
      </group>
    </group>
  );
}
