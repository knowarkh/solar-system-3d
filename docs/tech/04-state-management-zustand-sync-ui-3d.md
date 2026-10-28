# Fiche Tech 04 : State Management avec Zustand & Synchronisation 2D/3D 🔄

## 1. Le Problème de la Synchronisation 2D / 3D dans React
Dans une application d'atlas spatial, deux univers coexistent :
1. **L'arbre WebGL (interne au `<Canvas>`) :** Rendu à 60 FPS, manipulé par Three.js.
2. **L'arbre DOM HTML (externe au `<Canvas>`) :** Fiches documentaires, tiroirs tactiles, boutons d'action et carousel.

Si l'on utilise un simple `React.Context` ou un `useState` au niveau parent pour stocker la planète sélectionnée, chaque changement d'état force React à ré-évaluer l'intégralité du composant `<Canvas>`, détruisant la fluidité et provoquant des freeze visuels.

```
       ┌───────────────────────────────┐
       │     Store ZUSTAND Unique      │
       │ (selectedPlanet, scaleMode..) │
       └───────┬───────────────┬───────┘
               │               │
       Sélecteur granulaire    Sélecteur granulaire
               │               │
               ▼               ▼
      ┌─────────────────┐   ┌─────────────────┐
      │  Scène WebGL 3D │   │  Interface HTML │
      │  (Focus Caméra) │   │  (Bottom-Sheet) │
      └─────────────────┘   └─────────────────┘
```

---

## 2. Alternatives & Compromis Techniques (Trade-offs)

| Critère | Zustand (Choix Retenu) | React Context API | Redux Toolkit | Valtio / Signals |
| :--- | :--- | :--- | :--- | :--- |
| **Boilerplate** | Quasi nul (un simple hook) | Faible (mais nécessite Providers) | Élevé (reducers, actions, slices) | Faible |
| **Sélecteurs atomiques** | Oui (`state => state.attr`) | Non (re-render de tous les consommateurs) | Oui (`useSelector`) | Oui (tracking automatique) |
| **Poids bundle (gzip)** | **~1.1 Ko** | 0 Ko (intégré à React) | ~11 Ko | ~3 Ko |
| **Performance 60 FPS** | Excellente (aucun re-render superflu) | Risque élevé de saccades | Excellente mais trop verbeux | Bonne |

---

## 3. Architecture du Store `solarStore`

```typescript
// src/store/solarStore.ts
import { create } from 'zustand';

export type ScaleMode = 'logarithmic' | 'real';
export type MissionFilter = 'all' | 'past' | 'present' | 'future';

interface SolarState {
  // Navigation planétaire
  selectedPlanetId: string | null;
  setSelectedPlanetId: (id: string | null) => void;

  // Mode d'échelle
  scaleMode: ScaleMode;
  toggleScaleMode: () => void;

  // Vitesse orbitale & temps
  timeSpeed: number;
  setTimeSpeed: (speed: number) => void;
  isPaused: boolean;
  togglePause: () => void;

  // Calque des missions spatiales
  missionFilter: MissionFilter;
  setMissionFilter: (filter: MissionFilter) => void;

  // UI Mobile
  isBottomSheetOpen: boolean;
  setBottomSheetOpen: (open: boolean) => void;
}

export const useSolarStore = create<SolarState>((set) => ({
  selectedPlanetId: null,
  setSelectedPlanetId: (id) => set({ selectedPlanetId: id, isBottomSheetOpen: Boolean(id) }),

  scaleMode: 'logarithmic',
  toggleScaleMode: () => set((state) => ({ 
    scaleMode: state.scaleMode === 'logarithmic' ? 'real' : 'logarithmic' 
  })),

  timeSpeed: 1.0,
  setTimeSpeed: (speed) => set({ timeSpeed: speed }),
  isPaused: false,
  togglePause: () => set((state) => ({ isPaused: !state.isPaused })),

  missionFilter: 'all',
  setMissionFilter: (filter) => set({ missionFilter: filter }),

  isBottomSheetOpen: false,
  setBottomSheetOpen: (open) => set({ isBottomSheetOpen: open }),
}));
```

---

## 4. Consommation sans Re-render Intempestif

### Dans un composant UI 2D :
```tsx
export function PlanetBottomSheet() {
  // Se ré-exécute UNIQUEMENT si selectedPlanetId ou isBottomSheetOpen changent
  const selectedId = useSolarStore((state) => state.selectedPlanetId);
  const isOpen = useSolarStore((state) => state.isBottomSheetOpen);
  // ...
}
```

### Dans la scène 3D (Focus Controller) :
```tsx
export function FocusController() {
  const selectedPlanetId = useSolarStore((state) => state.selectedPlanetId);
  // Déclenche une interpolation de caméra sans toucher aux autres maillages
}
```

---

## 5. Piège Évité : État Continu vs État Discret
- **L'état discret** (quelle planète est active, quel tiroir est ouvert) vit dans **Zustand**.
- **L'état continu** (l'angle de rotation d'une planète qui s'incrémente 60 fois par seconde) vit **directement dans la mémoire Three.js (`mesh.rotation.y`)** via la boucle `useFrame`.
- Ne **jamais** mettre l'angle de rotation instantané dans un store Zustand, sous peine d'émettre 60 mutations d'état par seconde et de détruire la batterie du smartphone !

