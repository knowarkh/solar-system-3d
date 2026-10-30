// src/store/solarStore.ts
import { create } from 'zustand';
import type { ScaleMode } from '../types/solar';

interface SolarStore {
  // Sélection & focalisation
  selectedPlanetId: string | null;
  setSelectedPlanetId: (id: string | null) => void;

  // Système d'échelles
  scaleMode: ScaleMode;
  toggleScaleMode: () => void;
  setScaleMode: (mode: ScaleMode) => void;

  // Vitesse temporelle & animation
  timeSpeed: number;
  setTimeSpeed: (speed: number) => void;
  isPaused: boolean;
  togglePause: () => void;
  setPaused: (paused: boolean) => void;

  // Affichage des tracés orbitaux
  showOrbits: boolean;
  toggleShowOrbits: () => void;

  // Modal d'aide & commandes
  showHelpModal: boolean;
  toggleHelpModal: () => void;
  setShowHelpModal: (show: boolean) => void;
}

export const useSolarStore = create<SolarStore>((set) => ({
  selectedPlanetId: null,
  setSelectedPlanetId: (id) => set({ selectedPlanetId: id }),

  scaleMode: 'logarithmic',
  toggleScaleMode: () =>
    set((state) => ({
      scaleMode: state.scaleMode === 'logarithmic' ? 'real' : 'logarithmic',
    })),
  setScaleMode: (mode) => set({ scaleMode: mode }),

  timeSpeed: 1.0,
  setTimeSpeed: (speed) => set({ timeSpeed: speed }),
  isPaused: false,
  togglePause: () => set((state) => ({ isPaused: !state.isPaused })),
  setPaused: (paused) => set({ isPaused: paused }),

  showOrbits: true,
  toggleShowOrbits: () => set((state) => ({ showOrbits: !state.showOrbits })),

  showHelpModal: false,
  toggleHelpModal: () => set((state) => ({ showHelpModal: !state.showHelpModal })),
  setShowHelpModal: (show) => set({ showHelpModal: show }),
}));
