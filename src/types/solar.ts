// src/types/solar.ts

export type CelestialType = 'star' | 'planet' | 'dwarf' | 'moon';
export type ScaleMode = 'logarithmic' | 'real';
export type BodyCategory = 'star' | 'terrestrial' | 'gas_giant' | 'ice_giant' | 'moon';

export interface MoonData {
  id: string;
  parentId: string;
  name: string;
  englishName: string;
  radiusKm: number;             // Rayon moyen en km
  orbitDistanceKm: number;      // Demi-grand axe autour de la planète en km
  orbitalPeriodDays: number;    // Période orbitale en jours terrestres (négatif si orbite rétrograde, ex: Triton)
  color: string;
  meanTemperatureC: number;
  funFact: string;
  surfaceComposition: string[];
}

export interface EarthComparison {
  radiusRatio: number;        // Multiplicateur par rapport au rayon terrestre (Terre = 1.0)
  gravityRatio: number;       // Multiplicateur de gravité de surface (Terre = 1.0 g)
  distanceAU: number;         // Distance au Soleil en Unités Astronomiques (1 UA = 149.6M km)
  orbitalPeriodHuman: string; // Durée de révolution formulée pédagogiquement
}

export interface CelestialBody {
  id: string;
  name: string;
  englishName: string;
  type: CelestialType;
  category: BodyCategory;
  
  // Caractéristiques physiques réelles
  radiusKm: number;            // Rayon moyen en kilomètres
  orbitDistanceMillionKm: number; // Demi-grand axe en millions de km
  orbitalPeriodDays: number;   // Période de révolution en jours terrestres
  rotationPeriodHours: number; // Période de rotation propre en heures (négatif si rétrograde)
  axialTiltDeg: number;        // Inclinaison de l'axe de rotation en degrés
  orbitalInclinationDeg: number; // Inclinaison orbitale par rapport au plan de l'écliptique (degrés, Terre = 0°)
  ascendingNodeDeg: number;      // Longitude du nœud ascendant Ω (degrés)
  
  // Rendu visuel & couleur de fallback
  color: string;               // Couleur signature
  emissive?: boolean;          // Pour le Soleil
  hasRings?: boolean;          // Pour Saturne
  ringInnerRadiusKm?: number;
  ringOuterRadiusKm?: number;
  
  // Pédagogie & fiches
  funFact: string;
  atmosphericComposition: string[];
  meanTemperatureC: number;
  earthComparison: EarthComparison;

  // Position orbitale initiale harmonieuse (en degrés, optionnel)
  initialAngleDeg?: number;

  // Satellites naturels majeurs (lunes)
  moons?: MoonData[];
}
