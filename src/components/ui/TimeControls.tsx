// src/components/ui/TimeControls.tsx
import { useSolarStore } from '../../store/solarStore';
import { Play, Pause, FastForward } from 'lucide-react';

const SPEED_OPTIONS = [0.2, 0.5, 1.0, 2.0, 5.0, 10.0];

export function TimeControls() {
  const timeSpeed = useSolarStore((state) => state.timeSpeed);
  const setTimeSpeed = useSolarStore((state) => state.setTimeSpeed);
  const isPaused = useSolarStore((state) => state.isPaused);
  const togglePause = useSolarStore((state) => state.togglePause);

  return (
    <div className="flex items-center gap-2 bg-slate-900/85 backdrop-blur-md p-1.5 rounded-2xl border border-slate-700/60 shadow-xl pointer-events-auto">
      {/* Bouton Pause / Play */}
      <button
        onClick={togglePause}
        className={`w-9 h-9 rounded-xl flex items-center justify-center transition-all cursor-pointer ${
          isPaused
            ? 'bg-amber-500/20 text-amber-400 border border-amber-500/40 hover:bg-amber-500/30'
            : 'bg-sky-500/20 text-sky-400 border border-sky-500/40 hover:bg-sky-500/30'
        }`}
        title={isPaused ? 'Reprendre la révolution orbitale' : 'Figer le temps'}
      >
        {isPaused ? <Play size={16} className="translate-x-0.5" /> : <Pause size={16} />}
      </button>

      {/* Indicateur de vitesse avec icône */}
      <div className="hidden sm:flex items-center gap-1 pl-1 pr-2 text-slate-400 text-xs">
        <FastForward size={14} className="text-slate-500" />
        <span className="font-mono font-medium">Vitesse</span>
      </div>

      {/* Sélecteur de multiplicateurs */}
      <div className="flex items-center gap-1 bg-slate-950/60 p-1 rounded-xl border border-slate-800/80">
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
