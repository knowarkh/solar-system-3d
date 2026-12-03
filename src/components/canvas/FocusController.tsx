// src/components/canvas/FocusController.tsx
import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';
import { CameraControls } from '@react-three/drei';
import { useSolarStore } from '../../store/solarStore';
import { PLANETS_DATA, SUN_DATA, findMoonWithParent } from '../../data/planets';
import { findMissionById } from '../../data/missions';
import { getMissionRegistryId } from '../../utils/trajectories';
import { getVisualMoonRadius, getVisualRadius } from '../../utils/scale';
import { getCelestialBodyPosition } from '../../utils/celestialRegistry';
import { DEATH_STAR_ID, DEATH_STAR_VISUAL_RADIUS } from './DeathStar';

// Vecteurs statiques partagés réutilisés en boucle (zéro allocation GPU / zéro Garbage Collection)
const _planetPos = new THREE.Vector3(0, 0, 0);
const _currentTarget = new THREE.Vector3(0, 0, 0);

export function FocusController() {
  const controlsRef = useRef<CameraControls>(null!);
  const targetDistanceRef = useRef<number>(275);
  const selectedPlanetId = useSolarStore((state) => state.selectedPlanetId);
  const selectedMissionId = useSolarStore((state) => state.selectedMissionId);
  const scaleMode = useSolarStore((state) => state.scaleMode);
  const sheetSnap = useSolarStore((state) => state.sheetSnap);
  const isHudHidden = useSolarStore((state) => state.isHudHidden);

  const [isDesktop, setIsDesktop] = useState<boolean>(() =>
    typeof window !== 'undefined' ? window.matchMedia('(min-width: 1024px)').matches : false
  );

  useEffect(() => {
    const mq = window.matchMedia('(min-width: 1024px)');
    const handleChange = (e: MediaQueryListEvent) => setIsDesktop(e.matches);
    mq.addEventListener('change', handleChange);
    return () => mq.removeEventListener('change', handleChange);
  }, []);

  // Initialisation de la caméra à la première frame
  useEffect(() => {
    if (controlsRef.current) {
      controlsRef.current.setLookAt(0, 145, 235, 0, 0, 0, false);
    }
  }, []);

  // Déclenché à chaque changement d'astre/mission sélectionné ou de mode d'échelle
  useEffect(() => {
    if (!controlsRef.current) return;

    if (selectedMissionId) {
      // 0. Vue focalisée sur une mission spatiale (sonde, télescope ou rover)
      const mission = findMissionById(selectedMissionId);
      if (mission) {
        const targetDistance =
          mission.anchorMode === 'heliocentric'
            ? scaleMode === 'logarithmic'
              ? 48
              : 140
            : 12;
        targetDistanceRef.current = targetDistance;
        controlsRef.current.dollyTo(targetDistance, true);
        controlsRef.current.rotatePolarTo(Math.PI / 2.5, true);
      }
      return;
    }

    if (!selectedPlanetId) {
      // 1. Vue panoramique globale du système solaire
      const targetDistance = scaleMode === 'logarithmic' ? 275 : 500;
      targetDistanceRef.current = targetDistance;
      controlsRef.current.dollyTo(targetDistance, true);
      controlsRef.current.rotatePolarTo(Math.PI / 4, true);
    } else if (selectedPlanetId === 'sun') {
      // 2. Vue focalisée sur le Soleil
      const radius = getVisualRadius(SUN_DATA.radiusKm, true, scaleMode);
      const targetDistance = radius * 3.6;
      targetDistanceRef.current = targetDistance;
      controlsRef.current.dollyTo(targetDistance, true);
      controlsRef.current.rotatePolarTo(Math.PI / 2.3, true);
    } else if (selectedPlanetId === DEATH_STAR_ID) {
      // 2B. Vue focalisée sur l'Easter Egg Étoile Noire
      const r = scaleMode === 'logarithmic' ? DEATH_STAR_VISUAL_RADIUS : 1.1;
      const targetDistance = Math.max(r * 4.6, 5.5);
      targetDistanceRef.current = targetDistance;
      controlsRef.current.dollyTo(targetDistance, true);
      controlsRef.current.rotatePolarTo(Math.PI / 2.35, true);
    } else {
      // 3. Vue focalisée sur une planète
      const planet = PLANETS_DATA.find((p) => p.id === selectedPlanetId);
      if (planet) {
        const radius = getVisualRadius(planet.radiusKm, false, scaleMode);
        const hasMoons = Boolean(planet.moons?.length);
        const multiplier = planet.hasRings ? 5.8 : hasMoons ? 4.8 : 3.8;
        const targetDistance = Math.max(radius * multiplier, 4.5);
        targetDistanceRef.current = targetDistance;
        controlsRef.current.dollyTo(targetDistance, true);
        controlsRef.current.rotatePolarTo(Math.PI / 2.3, true);
      } else {
        // 4. Vue focalisée sur un satellite naturel (lune)
        const moonMatch = findMoonWithParent(selectedPlanetId);
        if (moonMatch) {
          const parentRadius = getVisualRadius(moonMatch.parent.radiusKm, false, scaleMode);
          const moonRadius = getVisualMoonRadius(
            moonMatch.moon.radiusKm,
            moonMatch.parent.radiusKm,
            parentRadius
          );
          const targetDistance = Math.max(moonRadius * 5.2, 2.2);
          targetDistanceRef.current = targetDistance;
          controlsRef.current.dollyTo(targetDistance, true);
          controlsRef.current.rotatePolarTo(Math.PI / 2.3, true);
        }
      }
    }
  }, [selectedPlanetId, selectedMissionId, scaleMode]);

  // Décalage de cadrage adaptatif (setFocalOffset) sans jamais décentrer le pivot d'orbite :
  // - Desktop (lg+) : décale l'astre vers la gauche (+x) pour libérer le Side Inspector droit
  // - Mobile (< lg) : remonte l'astre (+y) dans la moitié supérieure au-dessus du BottomSheet
  useEffect(() => {
    if (!controlsRef.current) return;
    const hasSelection = Boolean(selectedPlanetId || selectedMissionId);

    if (!hasSelection || isHudHidden) {
      controlsRef.current.setFocalOffset(0, 0, 0, true);
      return;
    }

    const refDistance = targetDistanceRef.current;

    if (isDesktop) {
      controlsRef.current.setFocalOffset(refDistance * 0.16, 0, 0, true);
      return;
    }

    if (sheetSnap === 'pill') {
      controlsRef.current.setFocalOffset(0, 0, 0, true);
      return;
    }

    const ratio = sheetSnap === 'half' ? 0.16 : 0.24;
    controlsRef.current.setFocalOffset(0, refDistance * ratio, 0, true);
  }, [selectedPlanetId, selectedMissionId, scaleMode, sheetSnap, isDesktop, isHudHidden]);

  // Priority -2 : Exécuté IMPÉRATIVEMENT :
  // 1. APRÈS Planet.useFrame (-3) et MissionProbe.useFrame (-2.5) -> positions à jour
  // 2. AVANT Drei CameraControls.update (-1) -> la caméra utilise la cible de la frame courante
  useFrame((_, delta) => {
    if (!controlsRef.current) return;

    // Récupération de la position en temps réel de la cible visée (mission ou astre)
    if (selectedMissionId) {
      const liveMissionPos = getCelestialBodyPosition(
        getMissionRegistryId(selectedMissionId),
        _planetPos
      );
      if (!liveMissionPos) {
        _planetPos.set(0, 0, 0);
      }
    } else if (!selectedPlanetId || selectedPlanetId === 'sun') {
      _planetPos.set(0, 0, 0);
    } else {
      const livePos = getCelestialBodyPosition(selectedPlanetId, _planetPos);
      if (!livePos) {
        _planetPos.set(0, 0, 0);
      }
    }

    // Poursuite cinématique continue :
    // - En vol d'approche : le point visé converge exponentiellement vers l'astre en mouvement
    // - En orbite verrouillée : le point visé colle au millimètre près à l'astre
    const dist = _currentTarget.distanceTo(_planetPos);

    if (dist > 0.05) {
      // Transition fluide exponentielle indépendante du framerate
      const lerpSpeed = 7.0;
      const factor = 1 - Math.exp(-lerpSpeed * delta);
      _currentTarget.lerp(_planetPos, factor);
    } else {
      // Verrouillage parfait sans la moindre téléportation
      _currentTarget.copy(_planetPos);
    }

    // Déplace le centre de rotation de CameraControls sans altérer les angles ou le zoom utilisateur
    controlsRef.current.moveTo(_currentTarget.x, _currentTarget.y, _currentTarget.z, false);
  }, -2);

  return (
    <CameraControls
      ref={controlsRef}
      makeDefault
      smoothTime={0.35} // Amortissement doux et réactif
      draggingSmoothTime={0.08} // Rotation instantanée et sans décalage au toucher/souris
      minDistance={1.0}
      maxDistance={6000}
      dollyToCursor={false} // Crucial : zoomer vers le centre de l'astre, jamais décentrer vers le curseur
      maxPolarAngle={Math.PI / 2 + 0.15}
    />
  );
}
