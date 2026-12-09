// src/App.tsx
import { Eye, LocateFixed, Orbit, Rocket } from 'lucide-react';
import { SolarCanvas } from './components/canvas/SolarCanvas';
import { Header } from './components/ui/Header';
import { TimeControls } from './components/ui/TimeControls';
import { PlanetQuickBar } from './components/ui/PlanetQuickBar';
import { MissionPanel } from './components/ui/MissionPanel';
import { GestureHint } from './components/ui/GestureHint';
import { HelpModal } from './components/ui/HelpModal';
import { ToastBanner } from './components/ui/ToastBanner';
import { PwaUpdateManager } from './components/ui/PwaUpdateManager';
import { useSolarStore } from './store/solarStore';

export default function App() {
  const isHudHidden = useSolarStore((state) => state.isHudHidden);
  const setHudHidden = useSolarStore((state) => state.setHudHidden);
  const showMissions = useSolarStore((state) => state.showMissions);
  const dockTab = useSolarStore((state) => state.dockTab);
  const setDockTab = useSolarStore((state) => state.setDockTab);
  const selectedPlanetId = useSolarStore((state) => state.selectedPlanetId);
  const selectedMissionId = useSolarStore((state) => state.selectedMissionId);
  const isCameraPanned = useSolarStore((state) => state.isCameraPanned);
  const requestRecenter = useSolarStore((state) => state.requestRecenter);

  const showRecenterButton = isCameraPanned && !selectedPlanetId && !selectedMissionId;

  return (
    <main className="relative w-dvw h-dvh overflow-hidden bg-slate-950">
      {/* 1. SCÈNE 3D WEBGL (Canvas R3F) */}
      <SolarCanvas />

      {/* 2. SURCOUCHE UI 2D (pointer-events-none sur le parent racine) */}
      <div
        inert={isHudHidden}
        className={`absolute inset-0 z-10 pointer-events-none flex flex-col justify-between safe-area-container transition-opacity duration-300 ${
          isHudHidden ? 'opacity-0' : 'opacity-100'
        }`}
      >
        {/* En-tête : Titre, bouton contextuel « Vue système » & pilule vitrée de filtres */}
        <Header />

        {/* Indication gestuelle fantôme au premier chargement */}
        <GestureHint />

        {/* Bouton discret de recentrage lorsque l'utilisateur s'est déplacé latéralement en vue globale */}
        {showRecenterButton && (
          <button
            onClick={requestRecenter}
            title="Recentrer la caméra sur le Soleil (Échap)"
            aria-label="Recentrer la caméra sur le Soleil"
            className="absolute top-14 sm:top-20 left-1/2 -translate-x-1/2 z-20 flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold bg-slate-900/90 hover:bg-slate-800 text-sky-200 hover:text-white border border-sky-400/50 backdrop-blur-xl shadow-lg shadow-sky-500/15 transition-all cursor-pointer select-none pointer-events-auto"
          >
            <LocateFixed size={14} className="text-sky-400" />
            <span>Recentrer</span>
            <kbd className="hidden sm:inline px-1.5 py-0.5 rounded bg-slate-800 text-sky-300 border border-slate-700 text-[10px] font-mono">
              Échap
            </kbd>
          </button>
        )}

        {/* Espace central libre laissant passer 100% des interactions tactiles vers la 3D */}
        <div className="flex-1 pointer-events-none" />

        {/* Pied de page : dock unifié 1 ligne sur desktop avec commutateur Planètes | Missions (4A) */}
        <footer className="px-1 pb-1 pt-0 sm:px-4 sm:pb-3 flex flex-col gap-1.5 sm:gap-2 max-w-6xl mx-auto w-full pointer-events-none">
          <div className="flex flex-col lg:flex-row lg:items-end gap-1.5 lg:gap-2 pointer-events-none">
            {/* Contrôles temporels + commutateur de dock Planètes | Missions quand le calque Missions est actif */}
            <div className="shrink-0 flex items-center gap-1.5 pointer-events-none">
              <TimeControls />

              {showMissions && (
                <div className="flex items-center p-1 rounded-2xl bg-slate-900/90 backdrop-blur-xl border border-slate-700/60 shadow-xl pointer-events-auto select-none">
                  <button
                    onClick={() => setDockTab('planets')}
                    className={`flex items-center gap-1 px-2.5 py-1.5 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
                      dockTab === 'planets'
                        ? 'bg-sky-500/25 text-sky-200 ring-1 ring-sky-400/50'
                        : 'text-slate-400 hover:text-white'
                    }`}
                    title="Afficher le sélecteur de planètes (le calque 3D des missions reste visible)"
                  >
                    <Orbit size={13} />
                    <span>Planètes</span>
                  </button>
                  <button
                    onClick={() => setDockTab('missions')}
                    className={`flex items-center gap-1 px-2.5 py-1.5 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
                      dockTab === 'missions'
                        ? 'bg-sky-500/25 text-sky-200 ring-1 ring-sky-400/50'
                        : 'text-slate-400 hover:text-white'
                    }`}
                    title="Afficher les filtres et le sélecteur de missions spatiales"
                  >
                    <Rocket size={13} />
                    <span>Missions</span>
                  </button>
                </div>
              )}
            </div>

            {/* Carousel actif (Planètes OU Missions) — les 2 composants restent montés pour leurs fiches */}
            <div className="min-w-0 flex-1 pointer-events-none">
              <PlanetQuickBar />
              <MissionPanel />
            </div>
          </div>
        </footer>
      </div>

      {/* Pilule discrète de sortie du Mode Immersion (touche H) */}
      {isHudHidden && (
        <button
          onClick={() => setHudHidden(false)}
          title="Réafficher l'interface (H ou Échap)"
          aria-label="Réafficher l'interface"
          className="fixed bottom-4 right-4 z-30 flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-medium bg-slate-900/75 hover:bg-slate-900/95 text-slate-300 hover:text-white border border-slate-700/60 backdrop-blur-md shadow-lg opacity-50 hover:opacity-100 transition-all cursor-pointer select-none pointer-events-auto"
        >
          <Eye size={14} className="text-sky-400" />
          <span>Interface</span>
          <kbd className="hidden sm:inline px-1.5 py-0.5 rounded bg-slate-800 text-sky-300 border border-slate-700 text-[10px] font-mono">
            H
          </kbd>
        </button>
      )}

      {/* Micro-toast éphémère de confirmation */}
      <ToastBanner />

      {/* Cycle de vie PWA : mise à jour disponible, notice post-version et indicateur hors-ligne */}
      <PwaUpdateManager />

      {/* Modal didactique d'aide & commandes */}
      <HelpModal />
    </main>
  );
}
