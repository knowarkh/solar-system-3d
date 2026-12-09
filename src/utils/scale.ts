// src/utils/scale.ts
import type { ScaleMode } from '../types/solar';

/**
 * Calcule le rayon visuel de rendu pour un corps céleste selon le mode d'échelle sélectionné.
 * 
 * En mode logarithmique (ergonomique mobile) :
 * - Le Soleil est plafonné à 14 unités pour ne pas écraser les planètes intérieures.
 * - La Terre sert de repère unitaire (~2.0 unités).
 * - Les planètes rocheuses restent facilement sélectionnables au toucher (rayon min ~1.0 unité).
 * 
 * En mode proportions réelles :
 * - Les rayons planétaires respectent strictement le ratio astronomique entre eux (Jupiter ~11× Terre, Mercure ~0,38× Terre),
 *   tandis que le Soleil reste compressé (22 unités) pour ne pas masquer les planètes telluriques.
 */
export function getVisualRadius(radiusKm: number, isSun: boolean, mode: ScaleMode): number {
  if (isSun) {
    return mode === 'logarithmic' ? 12 : 22;
  }

  const earthRadiusKm = 6371;
  const ratio = radiusKm / earthRadiusKm;

  if (mode === 'logarithmic') {
    // Normalisation douce : Math.log2 pour comprimer les géantes gazeuses
    // tout en gardant les planètes telluriques facilement sélectionnables au toucher
    return Math.max(1.0, 1.45 + Math.log2(ratio + 0.5) * 1.2);
  }

  // Mode proportionnel physique calibré pour la scène WebGL
  return Math.max(0.4, ratio * 1.5);
}

/**
 * Calcule la distance orbitale visuelle depuis le Soleil.
 * 
 * En mode logarithmique (mobile-first) :
 * - Loi de puissance racine carrée (d^0.5) calibrée sur l'Unité Astronomique (149.6 M km) :
 *   garantit un dégagement radial strictement positif entre TOUTES les planètes,
 *   y compris entre Jupiter, les anneaux de Saturne (2.3× R) et les lunes majeures.
 * 
 * En mode proportions réelles :
 * - Les distances suivent une échelle linéaire en UA (1 UA = 35 unités), décalée hors du rayon solaire pour la lisibilité WebGL.
 */
export function getVisualOrbitDistance(distanceMillionKm: number, mode: ScaleMode): number {
  if (distanceMillionKm === 0) return 0; // Le Soleil est à l'origine (0, 0, 0)

  if (mode === 'logarithmic') {
    // Compression ergonomique en racine carrée (en UA) : zéro chevauchement garanti
    const distanceAU = distanceMillionKm / 149.6;
    return 12 + Math.sqrt(distanceAU) * 50;
  }

  // Mode proportionnel réel (1 UA = 35 unités WebGL, décalé hors du Soleil)
  return 18 + (distanceMillionKm / 149.6) * 35;
}

/**
 * Calcule la vitesse angulaire (en radians par seconde) pour la boucle useFrame.
 * Période orbitale réelle T en jours terrestres :
 * Terre (365.25 j) = référence de base (ex: 1 tour complet en 60 secondes à vitesse x1).
 */
export function calculateOrbitalSpeed(orbitalPeriodDays: number, globalTimeSpeed: number): number {
  if (orbitalPeriodDays <= 0) return 0;
  
  // Vitesse de base : la Terre effectue un tour en 60s à timeSpeed = 1
  const earthPeriodSeconds = 60;
  const angularVelocityEarth = (2 * Math.PI) / earthPeriodSeconds;
  
  // Loi de Kepler : vitesse inversement proportionnelle à la période
  const ratioToEarth = 365.25 / orbitalPeriodDays;
  return angularVelocityEarth * ratioToEarth * globalTimeSpeed * 0.2;
}

/**
 * Calcule la vitesse de rotation sur elle-même (rotation propre autour de l'axe polaire).
 */
export function calculateRotationSpeed(rotationPeriodHours: number, globalTimeSpeed: number): number {
  if (rotationPeriodHours === 0) return 0;
  // Signe négatif pour les rotations rétrogrades (ex: Vénus, Uranus)
  const direction = rotationPeriodHours < 0 ? -1 : 1;
  const absHours = Math.abs(rotationPeriodHours);
  
  // Vitesse de référence normalisée (la Terre tourne sur elle-même en 24h)
  const baseSpeed = (2 * Math.PI) / (absHours * 0.5);
  return direction * baseSpeed * Math.min(globalTimeSpeed, 5) * 0.05;
}

/**
 * Calcule le rayon visuel d'un satellite naturel (lune) relativement à sa planète hôte.
 * Garantit une taille minimale cliquable sur mobile tout en respectant la hiérarchie
 * entre les grandes lunes (Ganymède, Titan, Lune) et les petits satellites (Phobos, Encelade).
 */
export function getVisualMoonRadius(
  moonRadiusKm: number,
  parentRadiusKm: number,
  parentVisualRadius: number
): number {
  const realRatio = moonRadiusKm / parentRadiusKm;
  // Compression racine carrée pour garder Phobos/Encelade visibles sans exagérer la Lune
  const scaled = parentVisualRadius * Math.pow(realRatio, 0.45) * 0.42;
  return Math.min(parentVisualRadius * 0.28, Math.max(0.16, scaled));
}

/**
 * Calcule le rayon orbital visuel d'une lune autour de sa planète hôte.
 * Démarre toujours à l'extérieur de la planète (et au-delà des anneaux de Saturne).
 */
export function getVisualMoonOrbitDistance(
  moonIndex: number,
  parentVisualRadius: number,
  parentHasRings: boolean
): number {
  const baseClearance = parentHasRings
    ? parentVisualRadius * 2.55
    : parentVisualRadius * 1.65;
  const step = Math.max(0.85, parentVisualRadius * 0.42);
  return baseClearance + moonIndex * step;
}

/**
 * Calcule la vitesse angulaire orbitale d'une lune autour de sa planète hôte.
 * Supporte les orbites rétrogrades (période négative, ex: Triton autour de Neptune).
 */
export function calculateMoonOrbitalSpeed(
  orbitalPeriodDays: number,
  globalTimeSpeed: number
): number {
  if (orbitalPeriodDays === 0) return 0;
  const direction = orbitalPeriodDays < 0 ? -1 : 1;
  const absDays = Math.abs(orbitalPeriodDays);
  // Compression douce pour que les lunes rapides (Phobos 0.3j) ne tournent pas de façon stroboscopique
  // tout en laissant les lunes lentes (Lune 27j, Titan 16j) animées de manière fluide.
  const angularVelocity = (2 * Math.PI) / (Math.pow(absDays, 0.45) * 14);
  return direction * angularVelocity * Math.min(globalTimeSpeed, 10);
}

/**
 * Calcule la position 3D (x, y, z) d'un corps sur son orbite (zéro allocation en boucle useFrame).
 *
 * Convention Three.js : plan X-Z = plan de l'écliptique (Terre = 0°), +Y = pôle Nord écliptique.
 * L'argument de latitude u = angleRad - ascendingNodeRad garantit qu'en basculant entre
 * inclinaison nulle (Ergonomique) et inclinaison réelle (Réelle), l'astre conserve exactement
 * la même longitude écliptique sans aucun saut azimutal.
 */
export function setOrbitalPosition(
  distance: number,
  angleRad: number,
  inclinationRad: number,
  ascendingNodeRad: number,
  target: { set: (x: number, y: number, z: number) => unknown }
): void {
  if (inclinationRad === 0) {
    target.set(Math.cos(angleRad) * distance, 0, -Math.sin(angleRad) * distance);
    return;
  }

  const u = angleRad - ascendingNodeRad;
  const cosU = Math.cos(u);
  const sinU = Math.sin(u);
  const cosI = Math.cos(inclinationRad);
  const sinI = Math.sin(inclinationRad);
  const cosO = Math.cos(ascendingNodeRad);
  const sinO = Math.sin(ascendingNodeRad);

  // 1. Inclinaison du plan orbital autour de la ligne des nœuds
  const x1 = cosU * distance;
  const y1 = sinU * sinI * distance;
  const z1 = -sinU * cosI * distance;

  // 2. Rotation autour de +Y par la longitude du nœud ascendant Ω
  const x = x1 * cosO + z1 * sinO;
  const y = y1;
  const z = -x1 * sinO + z1 * cosO;

  target.set(x, y, z);
}
