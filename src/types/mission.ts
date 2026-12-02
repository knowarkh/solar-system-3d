// src/types/mission.ts

export type MissionStatus = 'past' | 'present' | 'future';
export type MissionType = 'probe' | 'telescope' | 'rover' | 'crewed';
export type MissionAnchorMode = 'heliocentric' | 'lagrange_l2' | 'surface' | 'lunar_transit';

export interface AstronomicalWaypoint {
  targetName: string;
  date: string;
  /** Distance héliocentrique en Unités Astronomiques (1 UA = 149,6 M km) */
  distanceAU: number;
  /** Longitude écliptique en degrés (0° à 360°) */
  angleDeg: number;
  /** Inclinaison par rapport au plan de l'écliptique en degrés (ex: +35° pour Voyager 1) */
  inclinationDeg: number;
  eventDescription?: string;
}

export interface SpaceMission {
  id: string;
  name: string;
  agency: string;
  launchYear: number;
  endYear?: number;
  status: MissionStatus;
  type: MissionType;
  anchorMode: MissionAnchorMode;
  /** ID de la planète/lune cible principale (utilisé pour l'ancrage dynamique ou la référence) */
  primaryTarget: string;
  primaryTargetLabel: string;
  color: string;
  /** Waypoints astronomiques en UA (pour les trajectoires héliocentriques) */
  waypoints: AstronomicalWaypoint[];
  /** Position normalisée de la sonde sur sa courbe (0.0 = départ, 1.0 = position actuelle/finale) */
  currentProgressT: number;
  /** Distance actuelle ou distance d'objectif affichée dans la fiche */
  distanceLabel: string;
  /** Équivalent temps-lumière lisible (ex: "22 h 50-lumière") */
  lightTimeLabel: string;
  summary: string;
  keyDiscovery: string;
}
