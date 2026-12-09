# Fiche Tech 05 : Caméra Cinématique, CameraControls & Mode Carousel 🎥🚀

## 1. Le Besoin : Des Transitions Spatiales Sans Rupture Visuelle
Dans un atlas spatial tridimensionnel, la mise au point sur un corps céleste ne peut pas se résumer à un simple "saut" de caméra brutal (téléportation), qui désoriente l'utilisateur et brise la sensation d'immersion physique.

Le cahier des charges impose :
- Un travelling cinématique fluide se dégageant de l'orbite actuelle pour venir se verrouiller sur la cible suivante.
- L'adaptation dynamique de la distance focale (recul) selon le diamètre de l'astre (le Soleil nécessitant un recul adapté alors que Mercure ou la Terre nécessitent un cadrage rapproché).
- La poursuite continue en temps réel de l'astre en révolution orbitale sans à-coups ni fuite mémoire (zéro allocation dans `useFrame`).
- Un mode carousel horizontal tactile permettant de faire défiler les planètes d'un coup de pouce avec auto-centrage de la puce active.

---

## 2. Alternatives & Compromis Techniques (Trade-offs)

| Solution | Drei CameraControls (Choix Retenu) | OrbitControls classique | TWEEN.js / GSAP manuel |
| :--- | :--- | :--- | :--- |
| **Transitions automatiques** | Intégrées nativement via `setLookAt()` avec easing | Inexistantes (nécessite d'écrire son propre interpolateur) | Manuelles, complexe à synchroniser avec les contrôles orbitaux |
| **Reprise en main tactile** | Transparente : l'utilisateur peut interrompre un travelling à tout moment | Bonne | Souvent chaotique en cas de conflit avec le geste du doigt |
| **Limitation des angles** | Configuration fine du zoom min/max et du polar angle | Standard | À coder soi-même |
| **Taille & Intégration** | Déjà packagé dans `@react-three/drei` | Inclus dans Three.js | Dépendance tierce additionnelle (~15-30 Ko) |

---

## 3. Le Registre Spatial Découplé (`celestialRegistry`)

Pour synchroniser la position 3D d'une planète en mouvement avec la caméra sans déclencher 60 re-renders React par seconde, un registre en mémoire locale (`src/utils/celestialRegistry.ts`) stocke les références `THREE.Object3D` :

```typescript
// src/utils/celestialRegistry.ts
import * as THREE from 'three';

const registry = new Map<string, THREE.Object3D>();
const _tempWorldPos = new THREE.Vector3();

export function registerCelestialBody(id: string, object: THREE.Object3D): void {
  registry.set(id, object);
}

export function unregisterCelestialBody(id: string): void {
  registry.delete(id);
}

export function getCelestialBodyPosition(id: string, out = _tempWorldPos): THREE.Vector3 | null {
  const obj = registry.get(id);
  if (!obj) return null;
  obj.getWorldPosition(out);
  return out;
}
```

---

## 4. Le Composant `FocusController`

Le composant `FocusController` surveille `selectedPlanetId` et pilote `CameraControls` :
1. **Pendant la transition :** `setLookAt(cx, cy, cz, tx, ty, tz, true)` réalise un travelling doux amorti (`smoothTime = 0.75s`).
2. **Après la transition :** Dans la boucle `useFrame`, `controlsRef.current.moveTo(pos.x, pos.y, pos.z, false)` décale le repère cible en temps réel pour accompagner la révolution de la planète tout en permettant à l'utilisateur de continuer à zoomer et orbiter librement autour d'elle.

```tsx
// src/components/canvas/FocusController.tsx
import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';
import { CameraControls } from '@react-three/drei';
import { useSolarStore } from '../../store/solarStore';
import { PLANETS_DATA, SUN_DATA } from '../../data/planets';
import { getVisualRadius } from '../../utils/scale';
import { getCelestialBodyPosition } from '../../utils/celestialRegistry';

const _targetPos = new THREE.Vector3();
const _camPos = new THREE.Vector3();
const _trackingPos = new THREE.Vector3();

export function FocusController() {
  const controlsRef = useRef<CameraControls>(null!);
  const isTransitioningRef = useRef<boolean>(false);
  const transitionIdRef = useRef<number>(0);

  const selectedPlanetId = useSolarStore((state) => state.selectedPlanetId);
  const scaleMode = useSolarStore((state) => state.scaleMode);

  useEffect(() => {
    if (!controlsRef.current) return;

    const currentTransitionId = ++transitionIdRef.current;
    isTransitioningRef.current = true;

    // Vue globale du système
    if (!selectedPlanetId) {
      const cy = scaleMode === 'logarithmic' ? 110 : 320;
      const cz = scaleMode === 'logarithmic' ? 160 : 480;
      controlsRef.current
        .setLookAt(0, cy, cz, 0, 0, 0, true)
        .then(() => {
          if (transitionIdRef.current === currentTransitionId) {
            isTransitioningRef.current = false;
          }
        });
      return;
    }

    // Focalisation sur le Soleil
    if (selectedPlanetId === 'sun') {
      const radius = getVisualRadius(SUN_DATA.radiusKm, true, scaleMode);
      controlsRef.current.dollyTo(radius * 3.6, true);
      controlsRef.current.rotatePolarTo(Math.PI / 2.3, true);
      return;
    }

    const planet = PLANETS_DATA.find((p) => p.id === selectedPlanetId);
    if (!planet) return;

    const radius = getVisualRadius(planet.radiusKm, false, scaleMode);
    const ringMultiplier = planet.hasRings ? 4.8 : 3.8;
    const targetDistance = Math.max(radius * ringMultiplier, 3.5);
    controlsRef.current.dollyTo(targetDistance, true);
    controlsRef.current.rotatePolarTo(Math.PI / 2.3, true);
  }, [selectedPlanetId, scaleMode]);

  // Priority -2 : Synchronisation exacte
  // 1. APRÈS Planet.useFrame (-3)
  // 2. AVANT CameraControls.update (-1)
  useFrame((_, delta) => {
    if (!controlsRef.current) return;

    if (!selectedPlanetId || selectedPlanetId === 'sun') {
      _planetPos.set(0, 0, 0);
    } else {
      const livePos = getCelestialBodyPosition(selectedPlanetId, _planetPos);
      if (!livePos) _planetPos.set(0, 0, 0);
    }

    const dist = _currentTarget.distanceTo(_planetPos);
    if (dist > 0.05) {
      const factor = 1 - Math.exp(-7.0 * delta);
      _currentTarget.lerp(_planetPos, factor);
    } else {
      _currentTarget.copy(_planetPos);
    }

    controlsRef.current.moveTo(_currentTarget.x, _currentTarget.y, _currentTarget.z, false);
  }, -2);

  return (
    <CameraControls
      ref={controlsRef}
      makeDefault
      smoothTime={0.35}
      draggingSmoothTime={0.08}
      minDistance={1.0}
      maxDistance={6000}
      dollyToCursor={false}
      maxPolarAngle={Math.PI / 2 + 0.15}
    />
  );
}
```

---

## 5. Le Mode Carousel Tactile Horizontal (`PlanetQuickBar`)

Sur mobile, la barre de navigation inférieure offre une ergonomie à une seule main :
- **Auto-scroll intelligent :** Dès qu'un corps céleste est sélectionné (au toucher 3D ou via un bouton), le conteneur du carousel défile pour placer l'élément actif au centre.
- **Bouton Vue Globale :** Réinitialise instantanément la caméra vers la vue d'ensemble du système solaire.
- **Touches Précédent / Suivant :** Permettent de feuilleter le système solaire dans l'ordre astronomique (Mercure ➔ Neptune).
- **Fiche d'identité bottom-sheet :** Présente les données physiques clés sans masquer la planète cadrée à l'écran.

---

## 6. Pièges Fréquents (Gotchas) Résolus
1. **Élimination de la téléportation (Pursuit Navigation) :** Une transition statique `setLookAt()` prend un instantané à $t=0$, tandis que la planète continue sa révolution orbitale (particulièrement rapide pour Mercure et Vénus). À la fin de la transition, la planète se trouve à plusieurs unités de là, causant un "saut" abrupt. La solution consiste en une **courbe de poursuite continue** via amortissement exponentiel `_currentTarget.lerp(_planetPos, 1 - Math.exp(-speed * delta))` en temps réel, garantissant un verrouillage sans aucune secousse.
2. **Synchronisation des priorités `useFrame` (Résolution du déphasage inter-trame) :**
   - Drei `CameraControls` exécute sa mise à jour de matrice à la priorité `-1`.
   - Si les planètes bougent à la priorité `0`, la caméra a 1 à 2 trames de retard sur la planète, provoquant un tressautement lors du déplacement du curseur.
   - En appliquant `Planet.useFrame(..., -3)` ➔ `FocusController.useFrame(..., -2)` ➔ `CameraControls(-1)`, la chaîne de dépendance mathématique est synchronisée à la milliseconde près dans la même trame.
3. **Neutralisation de `onPointerMissed` :** Cliquer sur le vide spatial pour faire pivoter la caméra autour d'une planète ne doit jamais déclencher une désélection accidentelle de l'astre. La désélection est déléguée aux boutons explicites de l'UI.
4. **Désactivation de `dollyToCursor` :** Sur un astre en mouvement, zoomer vers le curseur déplace la cible hors du centre de la planète. `dollyToCursor: false` garantit que le zoom s'opère toujours rigoureusement vers le barycentre du corps céleste.

---

## 7. Déplacement Latéral (Pan / Truck) en Vue Globale & Bouton « Recentrer »
Initialement, `FocusController.useFrame` appelait `moveTo(0, 0, 0, false)` à chaque frame même sans astre sélectionné, annulant tout pan utilisateur.

**Architecture hybride retenue (Option 1 + raccourcis Laptop) :**
- **En Vue Globale (`!selectedPlanetId && !selectedMissionId`) :** `useFrame` ne force plus `moveTo(0, 0, 0)` en continu. L'utilisateur peut explorer librement par **clic droit + glisser**, **`Maj` + clic gauche** (trackpad), **glisser à 2 doigts** (tactile) ou **`ZQSD` / `WASD`** (`e.code` indépendant AZERTY/QWERTY, vitesse proportionnelle à la distance caméra via `controls.truck()`).
- **Bouton « Recentrer » (`isCameraPanned` / `recenterVersion`) :** Un vecteur statique `_liveTarget` vérifie dans `useFrame` (0 allocation, 0 re-render tant que l'état booléen ne change pas) si la cible s'est éloignée de plus de 2 unités de l'origine. Un bouton flottant « Recentrer » (et la touche `Échap`) déclenche alors `moveTo(0, 0, 0, true)` sans altérer le zoom ni l'angle utilisateur.
- **Transition fluide vers un astre :** Lors de la sélection d'une planète ou d'une mission depuis une vue pannnée, `_currentTarget` est initialisé via `controls.getTarget(_currentTarget)` pour garantir un vol d'approche sans aucun saut.
- **Amplitude polaire étendue (`maxPolarAngle = Math.PI - 0.12`) :** Permet de passer sous le plan de l'écliptique afin d'observer les inclinaisons orbitales 3D par la tranche.
