# Fiche Tech 09 : Module de Suivi des Missions Spatiales (Passé, Présent, Futur) 🛰️🌌

## 1. La Vision Pédagogique du Module
L'exploration spatiale humaine ne se limite pas à des planètes figées : elle est une aventure vivante jalonnée par des machines pionnières traversant le vide spatial.

Le cahier des charges définit ce module comme une **fonctionnalité majeure**, découpée en 3 époques :
1. **Missions Passées (Historiques) :** *Voyager 1 & 2* (vers l'espace interstellaire), *Cassini-Huygens* (exploration de Saturne et atterrissage sur Titan). Visualisation de la route complète et des points d'assistance gravitationnelle (*gravity assists*).
2. **Missions En Cours (Temps Réel) :** *James Webb Space Telescope* (en orbite de halo autour du point de Lagrange L2), *BepiColombo* (manœuvres d'approche de Mercure), *Perseverance* (astromobile sur le cratère Jezero de Mars).
3. **Missions À Venir (Futur) :** *Artemis III* (retour habité sur le pôle Sud de la Lune), *Dragonfly* (drone autonome à destination de Titan).

```
┌──────────────────────────────────────────────────────────────────┐
│                   SÉLECTEUR TEMPOREL DE MISSIONS                 │
├─────────────────┬──────────────────────┬─────────────────────────┤
│ [★ PASSÉES]     │ [★ EN COURS]         │ [★ À VENIR]             │
│ Voyager 1 & 2   │ James Webb (L2)      │ Artemis III             │
│ Cassini-Huygens │ BepiColombo          │ Dragonfly               │
│                 │ Perseverance         │                         │
└─────────────────┴──────────────────────┴─────────────────────────┘
```

---

## 2. Modèle de Données TypeScript Unifié

```typescript
// src/types/mission.ts
export type MissionStatus = 'past' | 'present' | 'future';
export type MissionType = 'probe' | 'telescope' | 'rover' | 'crewed';

export interface MissionWaypoint {
  targetName: string;
  date: string;
  coordinates: [number, number, number];
  eventDescription?: string; // Ex: "Assistance gravitationnelle de Jupiter"
}

export interface SpaceMission {
  id: string;
  name: string;
  agency: string;             // NASA, ESA, JAXA...
  launchYear: number;
  status: MissionStatus;
  type: MissionType;
  primaryTarget: string;      // ID de la planète ou zone cible
  color: string;              // Couleur de la trajectoire vectorielle
  trajectoryPoints: [number, number, number][]; // Points clés de la spline
  currentProgressT: number;   // Position normalisée entre 0.0 et 1.0
  summary: string;
  keyDiscovery: string;
}
```

---

## 3. Interpolation Spline le long de la Trajectoire

Pour positionner la sonde 3D sur sa route, nous utilisons la méthode `.getPointAt(t)` de `CatmullRomCurve3` où $t$ varie entre 0 (décollage) et 1 (fin de mission ou position actuelle) :

```tsx
// src/components/canvas/MissionProbe.tsx
import { useMemo, useRef } from 'react';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';
import { Line, Billboard, Text } from '@react-three/drei';
import { SpaceMission } from '../../types/mission';
import { createMissionCurve } from '../../utils/trajectories';

export function MissionProbe({ mission }: { mission: SpaceMission }) {
  const probeMeshRef = useRef<THREE.Group>(null!);
  
  // Génère la spline de la mission
  const curve = useMemo(() => {
    return createMissionCurve(mission.trajectoryPoints);
  }, [mission.trajectoryPoints]);

  // Points échantillonnés pour la ligne de route
  const linePoints = useMemo(() => {
    return curve.getPoints(96).map(p => [p.x, p.y, p.z] as [number, number, number]);
  }, [curve]);

  // Position instantanée de la sonde
  const currentPos = useMemo(() => {
    return curve.getPointAt(mission.currentProgressT);
  }, [curve, mission.currentProgressT]);

  return (
    <group>
      {/* Route vectorielle filaire */}
      <Line
        points={linePoints}
        color={mission.color}
        lineWidth={1.8}
        dashed={mission.status === 'future'}
        dashScale={2}
      />

      {/* Maillage repère de la sonde */}
      <group ref={probeMeshRef} position={[currentPos.x, currentPos.y, currentPos.z]}>
        <mesh>
          <octahedronGeometry args={[0.8]} />
          <meshBasicMaterial color={mission.color} />
        </mesh>
        
        {/* Étiquette toujours orientée face caméra */}
        <Billboard position={[0, 1.6, 0]}>
          <Text fontSize={0.9} color="#ffffff" anchorX="center" anchorY="bottom">
            {mission.name}
          </Text>
        </Billboard>
      </group>
    </group>
  );
}
```

---

## 4. Représentation Spécifique des Points de Lagrange (JWST)
Le télescope spatial James Webb ne tourne pas directement autour de la Terre, mais gravite autour du point de libration gravitationnelle **L2** (situé à 1,5 million de km de la Terre sur l'axe opposé au Soleil).
- Dans le modèle de calcul, la coordonnée de référence du JWST est calculée à partir du vecteur Terre-Soleil prolongé de sa distance L2.
- Une orbite de halo périodique en forme d'ellipse est modélisée autour de ce point fictif.

---

## 5. Compatibilité Multi-Échelles & Pièges Fréquents (Gotchas)
1. **Projection dynamique en Unités Astronomiques (`src/utils/trajectories.ts`) :** Plutôt que de figer des coordonnées WebGL `[x, y, z]`, chaque jalon est stocké en coordonnées polaires astronomiques `(distanceAU, angleDeg, inclinationDeg)` et projeté dynamiquement via `getVisualOrbitDistance()`. Les trajectoires restent ainsi parfaitement alignées avec les planètes lors du basculement **Ergonomique ↔ Réelle**. Au-delà de 32 UA (Voyager 1 & 2 dans l'espace interstellaire), une compression logarithmique douce maintient les sondes visibles dans le frustum.
2. **Ancrage dynamique sur planètes en mouvement (`celestialRegistry`) :** Les missions locales (JWST au point de Lagrange L2 dans l'axe Soleil → Terre, Perseverance sur Mars, Artemis III sur son arc Terre → Lune) suivent en temps réel leur planète hôte dans `useFrame` (`priority -2.5`, entre `Planet` à `-3` et `FocusController` à `-2`) avec zéro allocation mémoire.
3. **Échelles mixtes sondes / planètes :** La taille géométrique réelle d'une sonde (quelques mètres) est infiniment plus petite qu'un pixel. Les sondes utilisent un facteur d'échelle visuelle minimum (*icon scaling*) afin de rester discernables et cliquables au doigt.
4. **Synchronisation temporelle :** Pour les missions "En cours", la progression $t$ et le jeu de données curaté `src/data/missions.ts` serviront de fallback hors-ligne dès le branchement de la table Supabase `missions` (Sprint 4).

