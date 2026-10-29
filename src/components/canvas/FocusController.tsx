// src/components/canvas/FocusController.tsx
import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';
import { CameraControls } from '@react-three/drei';
import { useSolarStore } from '../../store/solarStore';
import { PLANETS_DATA, SUN_DATA } from '../../data/planets';
import { getVisualRadius } from '../../utils/scale';
import { getCelestialBodyPosition } from '../../utils/celestialRegistry';

// Vecteurs statiques partagés réutilisés en boucle (zéro allocation GPU / zéro Garbage Collection)
const _planetPos = new THREE.Vector3(0, 0, 0);
const _currentTarget = new THREE.Vector3(0, 0, 0);

export function FocusController() {
  const controlsRef = useRef<CameraControls>(null!);
  const selectedPlanetId = useSolarStore((state) => state.selectedPlanetId);
  const scaleMode = useSolarStore((state) => state.scaleMode);

  // Initialisation de la caméra à la première frame
  useEffect(() => {
    if (controlsRef.current) {
      controlsRef.current.setLookAt(0, 110, 160, 0, 0, 0, false);
    }
  }, []);

  // Déclenché à chaque changement d'astre sélectionné ou de mode d'échelle
  useEffect(() => {
    if (!controlsRef.current) return;

    if (!selectedPlanetId) {
      // 1. Vue panoramique globale du système solaire
      const targetDistance = scaleMode === 'logarithmic' ? 180 : 500;
      controlsRef.current.dollyTo(targetDistance, true);
      controlsRef.current.rotatePolarTo(Math.PI / 4, true);
    } else if (selectedPlanetId === 'sun') {
      // 2. Vue focalisée sur le Soleil
      const radius = getVisualRadius(SUN_DATA.radiusKm, true, scaleMode);
      const targetDistance = radius * 3.6;
      controlsRef.current.dollyTo(targetDistance, true);
      controlsRef.current.rotatePolarTo(Math.PI / 2.3, true);
    } else {
      // 3. Vue focalisée sur une planète
      const planet = PLANETS_DATA.find((p) => p.id === selectedPlanetId);
      if (planet) {
        const radius = getVisualRadius(planet.radiusKm, false, scaleMode);
        const ringMultiplier = planet.hasRings ? 4.8 : 3.8;
        const targetDistance = Math.max(radius * ringMultiplier, 3.5);
        controlsRef.current.dollyTo(targetDistance, true);
        controlsRef.current.rotatePolarTo(Math.PI / 2.3, true);
      }
    }
  }, [selectedPlanetId, scaleMode]);

  // Priority -2 : Exécuté IMPÉRATIVEMENT :
  // 1. APRÈS Planet.useFrame (priority -3) -> la position instantanée de l'astre est déjà à jour
  // 2. AVANT Drei CameraControls.update (priority -1) -> la caméra utilisera la cible de la frame courante
  useFrame((_, delta) => {
    if (!controlsRef.current) return;

    // Récupération de la position en temps réel de l'astre visé
    if (!selectedPlanetId || selectedPlanetId === 'sun') {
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
