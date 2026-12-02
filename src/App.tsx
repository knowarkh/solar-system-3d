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
    <main className="relative w-screen h-screen overflow-hidden bg-slate-950">
      {/* 1. SCÈNE 3D WEBGL (Canvas R3F) */}
      <SolarCanvas />

      {/* 2. SURCOUCHE UI 2D (pointer-events-none sur le parent racine) */}
      <div className="absolute inset-0 z-10 pointer-events-none flex flex-col justify-between safe-area-container">
        {/* En-tête : Titre, commutateur d'échelles & visibilité des orbites */}
        <Header />

        {/* Indication gestuelle fantôme au premier chargement */}
        <GestureHint />

        {/* Espace central libre laissant passer 100% des interactions tactiles vers la 3D */}
        <div className="flex-1" />

        {/* Pied de page : Commandes temporelles, Missions & Sélecteur rapide tactile des planètes */}
        <footer className="p-2 sm:p-5 flex flex-col gap-2 max-w-5xl mx-auto w-full">
          <div className="flex items-center justify-between gap-2">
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
