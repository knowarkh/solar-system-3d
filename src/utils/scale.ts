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
 * - Les rayons respectent strictement le ratio astronomique (Jupiter ~11x Terre, Mercure ~0.38x Terre).
 */
export function getVisualRadius(radiusKm: number, isSun: boolean, mode: ScaleMode): number {
  if (isSun) {
    return mode === 'logarithmic' ? 14 : 22;
  }

  const earthRadiusKm = 6371;
  const ratio = radiusKm / earthRadiusKm;

  if (mode === 'logarithmic') {
    // Normalisation douce : Math.log2 pour comprimer les géantes gazeuses
    return Math.max(1.0, 1.8 + Math.log2(ratio + 0.5) * 1.6);
  }

  // Mode proportionnel physique calibré pour la scène WebGL
  return Math.max(0.4, ratio * 1.5);
}

/**
 * Calcule la distance orbitale visuelle depuis le Soleil.
 * 
 * En mode logarithmique (mobile-first) :
 * - Les orbites sont espacées de manière harmonieuse afin que Mercure, Vénus, la Terre et Mars
 *   ne soient pas collées au Soleil, et que Neptune reste dans le champ de vision standard.
 * 
 * En mode proportions réelles :
 * - Les distances respectent rigoureusement les rapports de demi-grands axes astronomiques.
 */
export function getVisualOrbitDistance(distanceMillionKm: number, mode: ScaleMode): number {
  if (distanceMillionKm === 0) return 0; // Le Soleil est à l'origine (0, 0, 0)

  if (mode === 'logarithmic') {
    // Compression logarithmique étagée
    return 22 + Math.log10(distanceMillionKm + 5) * 48 - 35;
  }

  // Mode proportionnel réel (1 unité = ~15 millions de km, normalisé)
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
