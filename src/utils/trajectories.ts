// src/utils/trajectories.ts
import * as THREE from 'three';
import type { AstronomicalWaypoint } from '../types/mission';
import type { ScaleMode } from '../types/solar';
import { getVisualOrbitDistance } from './scale';

const AU_IN_MILLION_KM = 149.6;

/** Clé standardisée utilisée dans celestialRegistry pour les balises de missions spatiales */
export function getMissionRegistryId(missionId: string): string {
  return `mission:${missionId}`;
}

/**
 * Convertit une distance héliocentrique (en UA) en rayon visuel WebGL
 * parfaitement synchronisé avec le mode d'échelle actif (logarithmic vs real).
 *
 * Au-delà de Neptune (> 32 UA, espace interstellaire de Voyager 1 & 2),
 * une compression logarithmique douce évite que les sondes ne sortent du frustum caméra.
 */
export function getMissionVisualDistance(distanceAU: number, scaleMode: ScaleMode): number {
  if (distanceAU <= 0) return 0;

  if (scaleMode === 'logarithmic' && distanceAU > 32) {
    const neptuneEdge = getVisualOrbitDistance(32 * AU_IN_MILLION_KM, 'logarithmic');
    return neptuneEdge + Math.log10(distanceAU - 30) * 58;
  }

  if (scaleMode === 'real' && distanceAU > 40) {
    const outerEdge = getVisualOrbitDistance(40 * AU_IN_MILLION_KM, 'real');
    return outerEdge + Math.log10(distanceAU - 38) * 180;
  }

  return getVisualOrbitDistance(distanceAU * AU_IN_MILLION_KM, scaleMode);
}

/**
 * Projette un waypoint astronomique (distanceAU, angleDeg, inclinationDeg)
 * en vecteur 3D Three.js dans le repère héliocentrique (plan écliptique X-Z, hauteur Y).
 */
export function projectWaypointToVector3(
  waypoint: AstronomicalWaypoint,
  scaleMode: ScaleMode
): THREE.Vector3 {
  const r = getMissionVisualDistance(waypoint.distanceAU, scaleMode);
  const theta = (waypoint.angleDeg * Math.PI) / 180;
  const inc = (waypoint.inclinationDeg * Math.PI) / 180;

  const planarR = r * Math.cos(inc);
  const x = Math.cos(theta) * planarR;
  const y = Math.sin(inc) * r;
  const z = -Math.sin(theta) * planarR;

  return new THREE.Vector3(x, y, z);
}

/**
 * Génère une courbe spline Catmull-Rom centripète à partir des waypoints astronomiques.
 * Le type 'centripetal' empêche les boucles parasites (overshoot) lors des virages serrés
 * d'assistance gravitationnelle.
 */
export function createMissionCurve(
  waypoints: AstronomicalWaypoint[],
  scaleMode: ScaleMode
): THREE.CatmullRomCurve3 {
  const vectors = waypoints.map((wp) => projectWaypointToVector3(wp, scaleMode));
  return new THREE.CatmullRomCurve3(vectors, false, 'centripetal', 0.5);
}
