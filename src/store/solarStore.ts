// src/store/solarStore.ts
import { create } from 'zustand';
import type { ScaleMode } from '../types/solar';
import type { MissionStatus } from '../types/mission';
import { findMissionById } from '../data/missions';

export type MissionFilter = MissionStatus | 'all';
export type HelpModalTab = 'controls' | 'glossary';
export type SheetSnap = 'pill' | 'half' | 'full';
export type DockTab = 'planets' | 'missions';

interface SolarStore {
  // Sélection & focalisation (planète / lune)
  selectedPlanetId: string | null;
  setSelectedPlanetId: (id: string | null) => void;

  // Onglet actif du dock inférieur (Planètes | Missions) — indépendant de la visibilité 3D
  dockTab: DockTab;
  setDockTab: (tab: DockTab) => void;

  // Niveau d'ouverture du tiroir tactile (BottomSheet 3 crans)
  sheetSnap: SheetSnap;
  setSheetSnap: (snap: SheetSnap) => void;

  // Module Missions Spatiales (Passées / En cours / À venir)
  showMissions: boolean;
  toggleShowMissions: () => void;
  setShowMissions: (show: boolean) => void;
  missionFilter: MissionFilter;
  setMissionFilter: (filter: MissionFilter) => void;
  selectedMissionId: string | null;
  setSelectedMissionId: (id: string | null) => void;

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

  // Mode Immersion / Zen (masque le HUD pour contempler la 3D plein écran)
  isHudHidden: boolean;
  toggleHudHidden: () => void;
  setHudHidden: (hidden: boolean) => void;

  // Modal d'aide, commandes & glossaire
  showHelpModal: boolean;
  helpModalTab: HelpModalTab;
  toggleHelpModal: () => void;
  setShowHelpModal: (show: boolean) => void;
  setHelpModalTab: (tab: HelpModalTab) => void;
  openGlossary: () => void;
}

export const useSolarStore = create<SolarStore>((set) => ({
  selectedPlanetId: null,
  setSelectedPlanetId: (id) =>
    set((state) => ({
      selectedPlanetId: id,
      // Désélectionner la mission active si l'utilisateur cible une planète/lune
      selectedMissionId: id !== null ? null : state.selectedMissionId,
      dockTab: id !== null ? 'planets' : state.dockTab,
      // Réinitialiser le tiroir si fermeture ; sinon éviter de rester bloqué en plein écran
      sheetSnap: id === null ? 'pill' : state.sheetSnap === 'full' ? 'half' : state.sheetSnap,
    })),

  dockTab: 'planets',
  setDockTab: (tab) =>
    set((state) => ({
      dockTab: tab,
      // Basculer sur l'onglet Missions active automatiquement le calque 3D Missions
      showMissions: tab === 'missions' ? true : state.showMissions,
    })),

  sheetSnap: 'pill',
  setSheetSnap: (snap) => set({ sheetSnap: snap }),

  showMissions: false,
  toggleShowMissions: () =>
    set((state) => {
      const nextShow = !state.showMissions;
      return {
        showMissions: nextShow,
        selectedMissionId: nextShow ? state.selectedMissionId : null,
        dockTab: nextShow ? 'missions' : 'planets',
      };
    }),
  setShowMissions: (show) =>
    set((state) => ({
      showMissions: show,
      selectedMissionId: show ? state.selectedMissionId : null,
      dockTab: show ? state.dockTab : 'planets',
    })),
  missionFilter: 'all',
  setMissionFilter: (filter) =>
    set((state) => {
      if (filter === 'all' || !state.selectedMissionId) {
        return { missionFilter: filter };
      }
      const active = findMissionById(state.selectedMissionId);
      const stillVisible = active?.status === filter;
      return {
        missionFilter: filter,
        selectedMissionId: stillVisible ? state.selectedMissionId : null,
      };
    }),
  selectedMissionId: null,
  setSelectedMissionId: (id) =>
    set((state) => ({
      selectedMissionId: id,
      selectedPlanetId: id !== null ? null : state.selectedPlanetId,
      showMissions: id !== null ? true : state.showMissions,
      dockTab: id !== null ? 'missions' : state.dockTab,
      sheetSnap: id === null ? 'pill' : state.sheetSnap === 'full' ? 'half' : state.sheetSnap,
    })),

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

  isHudHidden: false,
  toggleHudHidden: () => set((state) => ({ isHudHidden: !state.isHudHidden })),
  setHudHidden: (hidden) => set({ isHudHidden: hidden }),

  showHelpModal: false,
  helpModalTab: 'controls',
  toggleHelpModal: () =>
    set((state) => ({
      showHelpModal: !state.showHelpModal,
      helpModalTab: state.showHelpModal ? state.helpModalTab : 'controls',
    })),
  setShowHelpModal: (show) => set({ showHelpModal: show }),
  setHelpModalTab: (tab) => set({ helpModalTab: tab }),
  openGlossary: () => set({ showHelpModal: true, helpModalTab: 'glossary' }),
}));
