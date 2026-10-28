# Fiche Tech 08 : Trajectoires Vectorielles, Splines Catmull-Rom & Line2 🛰️〰️

## 1. La Limitation Historique de WebGL : Le Piège de `gl.lineWidth`
Dans Three.js standard, pour tracer une orbite ou une route de sonde, on pense spontanément à `new THREE.Line()` associé à un `LineBasicMaterial({ linewidth: 2 })`.

**C'est un piège majeur de la spécification WebGL :**
Sur la quasi-totalité des processeurs graphiques modernes (OpenGL ES sous Android, Metal sous iOS), l'implémentation de `gl.lineWidth` est **matériellement bridée à 1.0 pixel**. Définir `linewidth: 2` ou `3` est purement et simplement ignoré par le driver !

Conséquences visuelles sur écran Retina :
- Une ligne de 1 pixel devient microscopique et presque invisible.
- Lors des déplacements de caméra, la ligne scintille violemment (*aliasing temporel*).
- Impossible de distinguer visuellement une orbite majeure d'une route secondaire.

---

## 2. Alternatives & Compromis Techniques (Trade-offs)

| Solution | Line2 / Fat Lines Drei (Choix Retenu) | LineBasicMaterial standard | TubeGeometry (Cylindres 3D) |
| :--- | :--- | :--- | :--- |
| **Épaisseur en pixels constante** | **Oui (ex. `lineWidth: 2.5px` fixe)** | Non (bloqué à 1px) | Non (l'épaisseur varie avec la distance) |
| **Coût Polygonal** | Modéré (quads orientés face caméra) | Minimal (1 ligne) | Très élevé (~8 à 12 sommets par segment) |
| **Antialiasing** | Intégré dans le shader dédié | Brutal / scintillements | Dépendant du MSAA global |
| **Adéquation Orbites & Sondes** | **Optimale** | Insuffisante | Trop lourd pour mobile |

---

## 3. Courbes Splines avec `CatmullRomCurve3`

Pour modéliser la trajectoire balistique complexe d'une sonde spatiale (ex. les trajectoires avec assistance gravitationnelle de Voyager ou Cassini), une simple ellipse keplérienne ne suffit pas. 

Nous utilisons une courbe spline cubique de **Catmull-Rom** :
- La courbe passe exactement par les points de passage (*waypoints*) historiques ou planifiés.
- Les dérivées aux nœuds sont continues, garantissant une trajectoire parfaitement lisse sans angles vifs.

```typescript
// src/utils/trajectories.ts
import * as THREE from 'three';

export function createMissionCurve(waypoints: [number, number, number][]): THREE.CatmullRomCurve3 {
  const points = waypoints.map(([x, y, z]) => new THREE.Vector3(x, y, z));
  return new THREE.CatmullRomCurve3(
    points,
    false,       // Trajectoire ouverte (non bouclée)
    'centripetal', // Paramétrisation centripète : évite les boucles et auto-intersections
    0.5          // Tension de courbure
  );
}
```

---

## 4. Rendu Déclaratif avec `@react-three/drei`

La bibliothèque Drei fournit une abstraction optimisée au-dessus de `Line2` : le composant `<Line />`.

```tsx
// src/components/canvas/OrbitLine.tsx
import { useMemo } from 'react';
import * as THREE from 'three';
import { Line } from '@react-three/drei';

interface OrbitLineProps {
  radiusX: number;
  radiusZ: number;
  color?: string;
  lineWidth?: number;
}

export function OrbitLine({ radiusX, radiusZ, color = '#38bdf8', lineWidth = 1.5 }: OrbitLineProps) {
  // Calcul d'une ellipse filaire fermée avec 96 points (compromis parfait fluidité/précision)
  const points = useMemo(() => {
    const pts: [number, number, number][] = [];
    const segments = 96;
    for (let i = 0; i <= segments; i++) {
      const theta = (i / segments) * Math.PI * 2;
      pts.push([Math.cos(theta) * radiusX, 0, Math.sin(theta) * radiusZ]);
    }
    return pts;
  }, [radiusX, radiusZ]);

  return (
    <Line
      points={points}
      color={color}
      lineWidth={lineWidth}
      transparent
      opacity={0.35}
    />
  );
}
```

---

## 5. Pièges Fréquents (Gotchas)
1. **Consommation mémoire des Fat Lines :** Chaque segment de `Line2` génère 2 triangles (un quad). Limiter le nombre d'échantillons de spline à ~96 pour les orbites planétaires et ~128 pour les trajectoires de sondes, afin de ne pas surcharger la mémoire tampon d'attributs.
2. **Gestion de la transparence :** Toujours activer `depthWrite: false` ou un `transparent: true` avec une opacité adéquate pour éviter les artefacts de tri de profondeur (*Z-fighting*) lorsque les trajectoires se croisent.

