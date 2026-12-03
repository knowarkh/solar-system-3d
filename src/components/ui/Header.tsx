// src/components/ui/Header.tsx
import { useEffect, useRef, useState } from 'react';
import { useSolarStore } from '../../store/solarStore';
import { PLANETS_DATA, SUN_DATA, findMoonWithParent } from '../../data/planets';
import { findMissionById } from '../../data/missions';
import { DEATH_STAR_ID } from '../canvas/DeathStar';
import {
  ArrowLeft,
  Eye,
  EyeOff,
  Sliders,
  Maximize2,
  Minimize2,
  HelpCircle,
  Rocket,
  PanelTopClose,
} from 'lucide-react';

export function Header() {
  const scaleMode = useSolarStore((state) => state.scaleMode);
  const toggleScaleMode = useSolarStore((state) => state.toggleScaleMode);
  const showOrbits = useSolarStore((state) => state.showOrbits);
  const toggleShowOrbits = useSolarStore((state) => state.toggleShowOrbits);
  const showMissions = useSolarStore((state) => state.showMissions);
  const toggleShowMissions = useSolarStore((state) => state.toggleShowMissions);
  const toggleHelpModal = useSolarStore((state) => state.toggleHelpModal);
  const toggleHudHidden = useSolarStore((state) => state.toggleHudHidden);
  const selectedPlanetId = useSolarStore((state) => state.selectedPlanetId);
  const setSelectedPlanetId = useSolarStore((state) => state.setSelectedPlanetId);
  const selectedMissionId = useSolarStore((state) => state.selectedMissionId);
  const setSelectedMissionId = useSolarStore((state) => state.setSelectedMissionId);
  const deathStarActive = useSolarStore((state) => state.deathStarActive);
  const toggleDeathStar = useSolarStore((state) => state.toggleDeathStar);
  const showToast = useSolarStore((state) => state.showToast);

  const logoTapCountRef = useRef<number>(0);
  const lastLogoTapRef = useRef<number>(0);

  const handleLogoTap = () => {
    const now = performance.now();
    if (now - lastLogoTapRef.current <= 1400) {
      logoTapCountRef.current += 1;
    } else {
      logoTapCountRef.current = 1;
    }
    lastLogoTapRef.current = now;

    if (logoTapCountRef.current === 3 && !deathStarActive) {
      showToast('Signal impérial faible détecté…');
    } else if (logoTapCountRef.current >= 5) {
      logoTapCountRef.current = 0;
      toggleDeathStar();
    }
  };

  const [isFullscreen, setIsFullscreen] = useState(false);

  // Masquer le bouton Plein Écran sur iOS (API non supportée) et en mode PWA déjà standalone
  const canUseFullscreen =
    typeof document !== 'undefined' &&
    Boolean(document.fullscreenEnabled) &&
    !window.matchMedia('(display-mode: standalone)').matches;

  // Résolution du titre contextuel de la vue active (Soleil, planète, lune ou mission)
  const activeFocus = (() => {
    if (selectedMissionId) {
      const mission = findMissionById(selectedMissionId);
      if (mission) return { label: mission.name, color: mission.color };
    }
    if (selectedPlanetId === 'sun') {
      return { label: SUN_DATA.name, color: SUN_DATA.color };
    }
    if (selectedPlanetId === DEATH_STAR_ID) {
      return { label: 'Étoile Noire', color: '#4ade80' };
    }
    if (selectedPlanetId) {
      const planet = PLANETS_DATA.find((p) => p.id === selectedPlanetId);
      if (planet) return { label: planet.name, color: planet.color };
      const moonMatch = findMoonWithParent(selectedPlanetId);
      if (moonMatch) {
        return {
          label: `${moonMatch.moon.name} · ${moonMatch.parent.name}`,
          color: moonMatch.moon.color,
        };
      }
    }
    return null;
  })();

  const handleResetSystemView = () => {
    setSelectedPlanetId(null);
    setSelectedMissionId(null);
  };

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
    <header className="px-1.5 pt-1 pb-0 sm:px-4 sm:pt-3 flex flex-row justify-between items-center gap-2 pointer-events-none">
      {/* 1. Marque OU bouton contextuel « Vue système » lors d'un focus */}
      <div className="flex items-center gap-1.5 sm:gap-2 min-w-0 pointer-events-auto">
        {activeFocus ? (
          <div className="flex items-center gap-1.5 sm:gap-2 min-w-0">
            <button
              onClick={handleResetSystemView}
              title="Revenir à la vue panoramique du système solaire (Échap)"
              aria-label="Revenir à la vue système"
              className="flex items-center gap-1.5 min-h-[34px] px-2.5 sm:px-3 py-1 rounded-xl text-xs font-semibold bg-slate-900/90 hover:bg-slate-800 text-sky-300 hover:text-white border border-sky-500/40 backdrop-blur-md shadow-md transition-all cursor-pointer select-none shrink-0"
            >
              <ArrowLeft size={14} />
              <span className="hidden sm:inline">Vue système</span>
            </button>

            <div className="flex items-center gap-1.5 px-2 sm:px-2.5 py-1 min-h-[34px] rounded-xl bg-slate-950/75 border border-slate-800/80 backdrop-blur-md min-w-0">
              <span
                className="w-2.5 h-2.5 rounded-full shrink-0"
                style={{ backgroundColor: activeFocus.color }}
              />
              <span className="text-xs sm:text-sm font-bold text-white truncate">
                {activeFocus.label}
              </span>
            </div>
          </div>
        ) : (
          <div
            onClick={handleLogoTap}
            className="flex items-center gap-1.5 sm:gap-3 min-w-0 cursor-pointer"
          >
            <img
              src="/logo.svg"
              alt="Logo Système Solaire 3D"
              width={40}
              height={40}
              className="w-8 h-8 sm:w-10 sm:h-10 shrink-0 drop-shadow-[0_0_12px_rgba(56,189,248,0.28)] select-none"
            />
            <div className="min-w-0">
              <h1 className="text-xs sm:text-xl font-black tracking-wider text-white uppercase drop-shadow-md flex items-center gap-1 truncate">
                <span className="hidden sm:inline">Système</span>
                <span>Solaire</span>
                <span className="text-sky-400 font-light">3D</span>
              </h1>
              <p className="hidden sm:block text-[11px] text-slate-400 font-mono tracking-tight">
                Atlas interactif du système solaire &amp; de l'exploration spatiale
              </p>
            </div>
          </div>
        )}
      </div>

      {/* 2. Barre de filtres & commandes : 1 ligne d'icônes sur mobile, pilule complète sur desktop */}
      <div className="flex items-center gap-0.5 sm:gap-1 shrink-0 pointer-events-auto bg-slate-900/80 backdrop-blur-xl border border-slate-700/60 p-1 rounded-2xl shadow-lg">
        {/* Fonctionnalité phare : Missions spatiales (mise en avant visuelle) */}
        <button
          onClick={toggleShowMissions}
          title={
            showMissions
              ? 'Masquer le calque des missions spatiales (M)'
              : 'Explorer les missions spatiales (M)'
          }
          aria-label={showMissions ? 'Masquer les missions' : 'Afficher les missions'}
          className={`flex items-center justify-center gap-1.5 min-h-[34px] w-8 sm:w-auto sm:px-3.5 py-1 rounded-xl text-xs font-bold tracking-wide transition-all cursor-pointer select-none ${
            showMissions
              ? 'bg-gradient-to-r from-amber-500/30 to-sky-500/30 text-white ring-1 ring-amber-400/70 shadow-sm shadow-amber-500/25'
              : 'bg-amber-500/12 text-amber-200 ring-1 ring-amber-400/35 hover:bg-amber-500/20 hover:text-white hover:ring-amber-400/60'
          }`}
        >
          <Rocket size={14} className={showMissions ? 'text-amber-300' : 'text-amber-400'} />
          <span className="hidden sm:inline">Missions</span>
        </button>

        <div className="w-px h-4 bg-slate-700/70 mx-0.5" />

        {/* Calque : Orbites filaires */}
        <button
          onClick={toggleShowOrbits}
          title={showOrbits ? 'Masquer les orbites filaires (O)' : 'Afficher les orbites filaires (O)'}
          aria-label={showOrbits ? 'Masquer les orbites' : 'Afficher les orbites'}
          className={`flex items-center justify-center gap-1.5 min-h-[34px] w-8 sm:w-auto sm:px-3 py-1 rounded-xl text-xs font-medium transition-all cursor-pointer select-none ${
            showOrbits
              ? 'bg-sky-500/15 text-sky-300 ring-1 ring-sky-400/35'
              : 'text-slate-400 hover:text-white hover:bg-slate-800/70'
          }`}
        >
          {showOrbits ? <Eye size={14} className="text-sky-300" /> : <EyeOff size={14} />}
          <span className="hidden sm:inline">Orbites</span>
        </button>

        <div className="hidden sm:block w-px h-4 bg-slate-700/70 mx-0.5" />

        {/* Paramètre physique : Double Système d'Échelles */}
        <button
          onClick={toggleScaleMode}
          title={
            scaleMode === 'logarithmic'
              ? "Échelle Ergonomique active — Cliquer pour passer à l'échelle Réelle"
              : "Échelle Réelle active — Cliquer pour passer à l'échelle Ergonomique"
          }
          aria-label={`Échelle ${scaleMode === 'logarithmic' ? 'ergonomique' : 'réelle'}`}
          className={`flex items-center justify-center gap-1.5 min-h-[34px] w-8 sm:w-auto sm:px-2.5 py-1 rounded-xl text-xs font-semibold transition-all cursor-pointer select-none ${
            scaleMode === 'real'
              ? 'bg-amber-500/20 text-amber-200 ring-1 ring-amber-400/45 sm:bg-transparent sm:ring-0 sm:text-slate-200 sm:hover:bg-slate-800/70'
              : 'text-slate-200 hover:bg-slate-800/70'
          }`}
        >
          <Sliders size={14} className="text-amber-400 shrink-0" />
          <span className="hidden md:inline text-slate-400 font-normal">Échelle :</span>
          <span className="hidden sm:inline text-sky-400 uppercase tracking-wider text-[11px]">
            {scaleMode === 'logarithmic' ? 'Ergonomique' : 'Réelle'}
          </span>
        </button>

        <div className="hidden sm:block w-px h-4 bg-slate-700/70 mx-0.5" />

        {/* Mode Immersion (masque l'interface — raccourci H) */}
        <button
          onClick={toggleHudHidden}
          title="Mode Immersion — Masquer l'interface (H)"
          aria-label="Mode Immersion"
          className="hidden sm:flex items-center gap-1.5 min-h-[34px] px-2 xl:px-2.5 py-1 rounded-xl text-xs font-medium text-slate-300 hover:text-white hover:bg-slate-800/70 transition-all cursor-pointer select-none"
        >
          <PanelTopClose size={14} className="text-slate-400" />
          <span className="hidden xl:inline">Immersion</span>
        </button>

        {/* Guide des Commandes & Glossaire */}
        <button
          onClick={toggleHelpModal}
          title="Guide des commandes & glossaire astronomique"
          aria-label="Aide et glossaire"
          className="flex items-center justify-center w-8 h-8 rounded-xl text-sky-400 hover:text-sky-300 hover:bg-slate-800/70 transition-all cursor-pointer select-none"
        >
          <HelpCircle size={15} />
        </button>

        {/* Mode Plein Écran (masqué automatiquement sur iOS et en PWA standalone) */}
        {canUseFullscreen && (
          <button
            onClick={toggleFullscreen}
            title={isFullscreen ? 'Quitter le plein écran' : 'Passer en plein écran'}
            aria-label={isFullscreen ? 'Quitter le plein écran' : 'Mode plein écran'}
            className="flex items-center justify-center w-8 h-8 rounded-xl text-slate-300 hover:text-white hover:bg-slate-800/70 transition-all cursor-pointer select-none"
          >
            {isFullscreen ? <Minimize2 size={14} /> : <Maximize2 size={14} />}
          </button>
        )}
      </div>
    </header>
  );
}
