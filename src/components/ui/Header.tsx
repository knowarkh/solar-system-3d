// src/components/ui/Header.tsx
import { useEffect, useState } from 'react';
import { useSolarStore } from '../../store/solarStore';
import { Eye, EyeOff, Sliders, Maximize2, Minimize2, HelpCircle, Rocket } from 'lucide-react';

export function Header() {
  const scaleMode = useSolarStore((state) => state.scaleMode);
  const toggleScaleMode = useSolarStore((state) => state.toggleScaleMode);
  const showOrbits = useSolarStore((state) => state.showOrbits);
  const toggleShowOrbits = useSolarStore((state) => state.toggleShowOrbits);
  const showMissions = useSolarStore((state) => state.showMissions);
  const toggleShowMissions = useSolarStore((state) => state.toggleShowMissions);
  const toggleHelpModal = useSolarStore((state) => state.toggleHelpModal);

  const [isFullscreen, setIsFullscreen] = useState(false);

  useEffect(() => {
    const handleFullscreenChange = () => {
      setIsFullscreen(!!document.fullscreenElement);
    };

    document.addEventListener('fullscreenchange', handleFullscreenChange);
    return () => {
      document.removeEventListener('fullscreenchange', handleFullscreenChange);
    };
  }, []);

  const toggleFullscreen = async () => {
    try {
      if (!document.fullscreenElement) {
        await document.documentElement.requestFullscreen();
      } else {
        await document.exitFullscreen();
      }
    } catch {
      // Ignorer si bloqué par l'environnement du navigateur (ex: iframe restreinte)
    }
  };

  return (
    <header className="p-3 sm:p-5 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 pointer-events-auto">
      {/* 1. Marque & Titre */}
      <div className="flex items-center gap-2.5 sm:gap-3">
        <img
          src="/logo.svg"
          alt="Logo Système Solaire 3D"
          width={40}
          height={40}
          className="w-9 h-9 sm:w-10 sm:h-10 shrink-0 drop-shadow-[0_0_12px_rgba(56,189,248,0.28)] select-none"
        />
        <div>
          <h1 className="text-base sm:text-xl font-black tracking-wider text-white uppercase drop-shadow-md flex items-center gap-1.5">
            Système Solaire <span className="text-sky-400 font-light">3D</span>
          </h1>
          <p className="text-[10px] sm:text-[11px] text-slate-400 font-mono tracking-tight">
            Atlas interactif du système solaire &amp; de l'exploration spatiale
          </p>
        </div>
      </div>

      {/* 2. Barre de commandes d'en-tête (Toggles) */}
      <div className="flex items-center gap-1.5 sm:gap-2 flex-wrap">
        {/* Toggle Calque 3D Missions Spatiales */}
        <button
          onClick={toggleShowMissions}
          title={
            showMissions
              ? 'Masquer le calque des missions spatiales'
              : 'Afficher les missions spatiales (Passées, En cours, À venir)'
          }
          aria-label={showMissions ? 'Masquer les missions' : 'Afficher les missions'}
          className={`flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-xl text-xs font-semibold border transition-all cursor-pointer select-none ${
            showMissions
              ? 'bg-sky-500/25 text-sky-200 border-sky-400/60 shadow-sm shadow-sky-500/20'
              : 'bg-slate-900/90 text-slate-300 border-slate-700/60 hover:text-white hover:border-sky-500/40'
          }`}
        >
          <Rocket size={13} className={showMissions ? 'text-sky-300' : 'text-amber-400'} />
          <span>Missions</span>
        </button>

        {/* Toggle Affichage des orbites */}
        <button
          onClick={toggleShowOrbits}
          title={showOrbits ? 'Masquer les orbites filaires' : 'Afficher les orbites filaires'}
          aria-label={showOrbits ? 'Masquer les orbites' : 'Afficher les orbites'}
          className={`flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-xl text-xs font-medium border transition-all cursor-pointer select-none ${
            showOrbits
              ? 'bg-slate-900/90 text-sky-400 border-sky-500/40 shadow-sm'
              : 'bg-slate-950/60 text-slate-500 border-slate-800 hover:text-slate-300'
          }`}
        >
          {showOrbits ? <Eye size={14} /> : <EyeOff size={14} />}
          <span className="hidden xs:inline">Orbites</span>
        </button>

        {/* Toggle Double Système d'Échelles (Logarithmique vs Réel) */}
        <button
          onClick={toggleScaleMode}
          title="Basculer entre l'échelle ergonomique mobile et les distances astronomiques réelles"
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold bg-slate-900/90 hover:bg-slate-850 text-slate-200 border border-slate-700/60 backdrop-blur-md shadow-md hover:border-sky-500/50 transition-all cursor-pointer select-none"
        >
          <Sliders size={13} className="text-amber-400 shrink-0" />
          <span className="hidden sm:inline text-slate-400 font-normal">Échelle :</span>
          <span className="text-sky-400 uppercase tracking-wider text-[10px] sm:text-[11px]">
            {scaleMode === 'logarithmic' ? 'Ergonomique' : 'Réelle'}
          </span>
        </button>

        {/* Bouton Guide des Commandes */}
        <button
          onClick={toggleHelpModal}
          title="Guide des commandes & raccourcis"
          aria-label="Aide et raccourcis"
          className="flex items-center justify-center w-8 h-8 rounded-xl text-xs bg-slate-900/90 hover:bg-slate-800 text-sky-400 hover:text-sky-300 border border-slate-700/60 backdrop-blur-md transition-all cursor-pointer select-none"
        >
          <HelpCircle size={15} />
        </button>

        {/* Mode Plein Écran Immersif */}
        <button
          onClick={toggleFullscreen}
          title={isFullscreen ? 'Quitter le plein écran' : 'Mode plein écran immersif'}
          aria-label={isFullscreen ? 'Quitter le plein écran' : 'Mode plein écran'}
          className="flex items-center justify-center w-8 h-8 rounded-xl text-xs bg-slate-900/90 hover:bg-slate-800 text-slate-300 hover:text-white border border-slate-700/60 backdrop-blur-md transition-all cursor-pointer select-none"
        >
          {isFullscreen ? <Minimize2 size={14} /> : <Maximize2 size={14} />}
        </button>
      </div>
    </header>
  );
}
