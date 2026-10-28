# Fiche Tech 05 : Caméra Cinématique, CameraControls & Mode Carousel 🎥🚀

## 1. Le Besoin : Des Transitions Spatiales Sans Rupture Visuelle
Dans un atlas spatial tridimensionnel, la mise au point sur un corps céleste ne peut pas se résumer à un simple "saut" de caméra brutal (téléportation), qui désoriente l'utilisateur et brise la sensation d'immersion physique.

Le cahier des charges impose :
- Un travelling cinématique fluide se dégageant de l'orbite actuelle pour venir se verrouiller sur la cible suivante.
- L'adaptation dynamique de la distance focale (recul) selon le diamètre de l'astre (le Soleil nécessitant un recul 100 fois plus grand que Mercure).
- Un mode carousel horizontal tactile permettant de faire défiler les planètes d'un coup de pouce.

---

## 2. Alternatives & Compromis Techniques (Trade-offs)

| Solution | Drei CameraControls (Choix Retenu) | OrbitControls classique | TWEEN.js / GSAP manuel |
| :--- | :--- | :--- | :--- |
| **Transitions automatiques** | Intégrées nativement via `setLookAt()` avec easing | Inexistantes (nécessite d'écrire son propre interpolateur) | Manuelles, complexe à synchroniser avec les contrôles orbitaux |
| **Reprise en main tactile** | Transparente : l'utilisateur peut interrompre un travelling à tout moment | Bonne | Souvent chaotique en cas de conflit avec le geste du doigt |
| **Limitation des angles** | Configuration fine du zoom min/max et du polar angle | Standard | À coder soi-même |
| **Taille & Intégration** | Déjà packagé dans `@react-three/drei` | Inclus dans Three.js | Dépendance tierce additionnelle (~15-30 Ko) |

---

## 3. Le Composant `FocusController`

Le rôle du composant `FocusController` est de surveiller les changements de `selectedPlanetId` dans le store Zustand et de piloter les coordonnées cibles de la caméra :

```tsx
// src/components/canvas/FocusController.tsx
import { useEffect, useRef } from 'react';
import { useThree } from '@react-three/fiber';
import { CameraControls } from '@react-three/drei';
import { useSolarStore } from '../../store/solarStore';
import { PLANETS_DATA } from '../../data/planets';

export function FocusController() {
  const controlsRef = useRef<CameraControls>(null!);
  const selectedPlanetId = useSolarStore((state) => state.selectedPlanetId);
  const scaleMode = useSolarStore((state) => state.scaleMode);

  useEffect(() => {
    if (!controlsRef.current) return;

    if (!selectedPlanetId) {
      // Vue globale systémique : recul panoramique avec vue inclinée à 45°
      controlsRef.current.setLookAt(0, 180, 260, 0, 0, 0, true);
      return;
    }

    const planet = PLANETS_DATA.find((p) => p.id === selectedPlanetId);
    if (!planet) return;

    // Calcul du rayon et du recul selon le mode d'échelle
    const radius = scaleMode === 'logarithmic' ? planet.logRadius : planet.realRadius;
    const distanceOffset = radius * 4.5; // Recul proportionnel pour cadrer l'astre

    // Cible : position instantanée de la planète
    const [targetX, targetY, targetZ] = planet.currentPosition;

    controlsRef.current.setLookAt(
      targetX + distanceOffset * 0.7,
      targetY + distanceOffset * 0.4,
      targetZ + distanceOffset * 0.9,
      targetX,
      targetY,
      targetZ,
      true // Animation cinématique fluide activée
    );
  }, [selectedPlanetId, scaleMode]);

  return (
    <CameraControls
      ref={controlsRef}
      smoothTime={0.8} // Durée de l'amortissement cinématique en secondes
      minDistance={1.2}
      maxDistance={2500}
      dollyToCursor={true}
    />
  );
}
```

---

## 4. Le Mode Carousel Tactile Horizontal
Sur mobile, une barre de défilement horizontal située en bas de l'écran liste les icônes miniatures des 8 planètes. Un balayage (*swipe*) permet de sélectionner la planète suivante :

```
[ < Soleil ]  [ Mercure ]  [ ★ Vénus ★ ]  [ Terre ]  [ Mars > ]
                                 │
                   Déclenche focus cinématique
```

Le travelling s'exécute automatiquement en se dégageant de l'angle précédent sans coupure brusque de la scène 3D.

---

## 5. Pièges Fréquents (Gotchas)
1. **La Terre tourne pendant le travelling :** Comme la planète est en orbite autour du Soleil, son centre de gravité bouge constamment dans l'espace. Le travelling doit soit cibler un point statique pour la durée de la transition, soit verrouiller la caméra dans le repère local de l'astre (attachement de la caméra au groupe de la planète).
2. **Empêcher la caméra de traverser le maillage :** Calculer un `distanceOffset` rigoureusement supérieur au rayon de la planète pour éviter que la caméra ne se retrouve à l'intérieur de la géométrie de la planète (*clipping*).

