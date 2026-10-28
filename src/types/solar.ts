// src/types/solar.ts

export type CelestialType = 'star' | 'planet' | 'dwarf' | 'moon';
export type ScaleMode = 'logarithmic' | 'real';

export interface CelestialBody {
  id: string;
  name: string;
  englishName: string;
  type: CelestialType;
  
  // Caractéristiques physiques réelles
  radiusKm: number;            // Rayon moyen en kilomètres
  orbitDistanceMillionKm: number; // Demi-grand axe en millions de km
  orbitalPeriodDays: number;   // Période de révolution en jours terrestres
  rotationPeriodHours: number; // Période de rotation propre en heures (négatif si rétrograde)
  axialTiltDeg: number;        // Inclinaison de l'axe de rotation en degrés
  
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
}
