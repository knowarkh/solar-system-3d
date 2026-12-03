// src/App.tsx
import { SolarCanvas } from './components/canvas/SolarCanvas';
import { Header } from './components/ui/Header';
import { TimeControls } from './components/ui/TimeControls';
import { PlanetQuickBar } from './components/ui/PlanetQuickBar';
import { MissionPanel } from './components/ui/MissionPanel';
import { GestureHint } from './components/ui/GestureHint';
import { HelpModal } from './components/ui/HelpModal';

export default function App() {
  return (
    <main className="relative w-dvw h-dvh overflow-hidden bg-slate-950">
      {/* 1. SCÈNE 3D WEBGL (Canvas R3F) */}
      <SolarCanvas />

      {/* 2. SURCOUCHE UI 2D (pointer-events-none sur le parent racine) */}
      <div className="absolute inset-0 z-10 pointer-events-none flex flex-col justify-between safe-area-container">
        {/* En-tête : Titre, bouton contextuel « Vue système » & filtres d'affichage */}
        <Header />

        {/* Indication gestuelle fantôme au premier chargement */}
        <GestureHint />

        {/* Espace central libre laissant passer 100% des interactions tactiles vers la 3D */}
        <div className="flex-1 pointer-events-none" />

        {/* Pied de page (zone du pouce) : Commandes temporelles, Missions & Sélecteur rapide */}
        <footer className="px-1 pb-1 pt-0 sm:px-4 sm:pb-3 flex flex-col gap-1.5 sm:gap-2 max-w-5xl mx-auto w-full pointer-events-none">
          <div className="flex items-center justify-between gap-2 pointer-events-none">
            <TimeControls />
          </div>
          <MissionPanel />
          <PlanetQuickBar />
        </footer>
      </div>

      {/* Modal didactique d'aide & commandes */}
      <HelpModal />
    </main>
  );
}
