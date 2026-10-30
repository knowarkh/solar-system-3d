// src/components/ui/TimeControls.tsx
import { useState, useRef, useEffect } from 'react';
import { useSolarStore } from '../../store/solarStore';
import { Play, Pause, Gauge, ChevronUp } from 'lucide-react';

const SPEED_OPTIONS = [0.2, 0.5, 1.0, 2.0, 5.0, 10.0];

export function TimeControls() {
  const timeSpeed = useSolarStore((state) => state.timeSpeed);
  const setTimeSpeed = useSolarStore((state) => state.setTimeSpeed);
  const isPaused = useSolarStore((state) => state.isPaused);
  const togglePause = useSolarStore((state) => state.togglePause);

  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  // Fermer le popover si clic à l'extérieur
  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setIsMenuOpen(false);
      }
    }
    if (isMenuOpen) {
      document.addEventListener('mousedown', handleClickOutside);
      document.addEventListener('touchstart', handleClickOutside);
    }
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('touchstart', handleClickOutside);
    };
  }, [isMenuOpen]);

  return (
    <div
      ref={containerRef}
      className="relative flex items-center gap-1.5 sm:gap-2 bg-slate-900/90 backdrop-blur-xl p-1.5 rounded-2xl border border-slate-700/60 shadow-xl pointer-events-auto select-none"
    >
      {/* Bouton Pause / Play */}
      <button
        onClick={togglePause}
        className={`w-8 h-8 sm:w-9 sm:h-9 rounded-xl flex items-center justify-center transition-all cursor-pointer ${
          isPaused
            ? 'bg-amber-500/25 text-amber-300 border border-amber-500/50 hover:bg-amber-500/35 shadow-sm shadow-amber-500/20'
            : 'bg-sky-500/20 text-sky-400 border border-sky-500/40 hover:bg-sky-500/30'
        }`}
        title={isPaused ? 'Reprendre la révolution orbitale (Espace)' : 'Figer le temps (Espace)'}
        aria-label={isPaused ? 'Reprendre la simulation' : 'Pause'}
      >
        {isPaused ? <Play size={15} className="translate-x-0.5" /> : <Pause size={15} />}
      </button>

      {/* État PAUSE ou Vitesse en texte compact */}
      {isPaused && (
        <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-amber-400/90 px-1 animate-pulse">
          Pause
        </span>
      )}

      {/* 1. Vue Mobile : Bouton compact déclenchant le menu popover */}
      <div className="sm:hidden relative">
        <button
          onClick={() => setIsMenuOpen(!isMenuOpen)}
          className="flex items-center gap-1 px-2.5 py-1 rounded-xl text-xs font-mono font-bold bg-slate-950/70 border border-slate-800 text-sky-400 hover:border-slate-700 cursor-pointer"
          title="Modifier la vitesse de révolution"
        >
          <Gauge size={12} className="text-slate-400" />
          <span>{timeSpeed}x</span>
          <ChevronUp
            size={12}
            className={`transition-transform duration-200 text-slate-400 ${
              isMenuOpen ? 'rotate-180' : ''
            }`}
          />
        </button>

        {/* Popover mobile flottant au-dessus */}
        {isMenuOpen && (
          <div className="absolute bottom-full mb-2 left-0 z-30 flex items-center gap-1 bg-slate-950/95 backdrop-blur-2xl p-1.5 rounded-2xl border border-sky-500/30 shadow-2xl shadow-sky-500/10">
            {SPEED_OPTIONS.map((speed) => {
              const isActive = timeSpeed === speed;
              return (
                <button
                  key={`speed-m-${speed}`}
                  onClick={() => {
                    setTimeSpeed(speed);
                    setIsMenuOpen(false);
                  }}
                  className={`px-2 py-1 text-xs font-mono rounded-lg transition-all cursor-pointer ${
                    isActive
                      ? 'bg-sky-500 text-slate-950 font-black shadow-sm'
                      : 'text-slate-300 hover:text-white hover:bg-slate-800/80'
                  }`}
                >
                  {speed}x
                </button>
              );
            })}
          </div>
        )}
      </div>

      {/* 2. Vue Desktop / Tablette (sm:) : Rangée complète immédiate */}
      <div className="hidden sm:flex items-center gap-1 pl-1 pr-1.5 text-slate-400 text-xs">
        <Gauge size={13} className="text-slate-500" />
        <span className="font-mono font-medium">Vitesse</span>
      </div>

      <div className="hidden sm:flex items-center gap-1 bg-slate-950/60 p-1 rounded-xl border border-slate-800/80">
        {SPEED_OPTIONS.map((speed) => {
          const isActive = timeSpeed === speed;
          return (
            <button
              key={`speed-${speed}`}
              onClick={() => setTimeSpeed(speed)}
              className={`px-2.5 py-1 text-xs font-mono rounded-lg transition-all cursor-pointer ${
                isActive
                  ? 'bg-sky-500 text-slate-950 font-bold shadow-sm'
                  : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/60'
              }`}
            >
              {speed}x
            </button>
          );
        })}
      </div>
    </div>
  );
}
