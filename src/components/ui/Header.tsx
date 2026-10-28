// src/components/ui/Header.tsx
import { useSolarStore } from '../../store/solarStore';
import { Eye, EyeOff, Sparkles, Sliders } from 'lucide-react';

export function Header() {
  const scaleMode = useSolarStore((state) => state.scaleMode);
  const toggleScaleMode = useSolarStore((state) => state.toggleScaleMode);
  const showOrbits = useSolarStore((state) => state.showOrbits);
  const toggleShowOrbits = useSolarStore((state) => state.toggleShowOrbits);

  return (
    <header className="p-4 sm:p-6 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 pointer-events-auto">
      {/* Titre & Sous-titre */}
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-amber-500 to-sky-400 p-[1px] shadow-lg shadow-sky-500/20">
          <div className="w-full h-full bg-slate-950/90 rounded-[11px] flex items-center justify-center">
            <Sparkles className="w-5 h-5 text-sky-400" />
          </div>
        </div>
        <div>
          <h1 className="text-lg sm:text-xl font-black tracking-wider text-white uppercase drop-shadow-md">
            Système Solaire <span className="text-sky-400 font-light">3D</span>
          </h1>
          <p className="text-[11px] text-slate-400 font-mono tracking-tight">
            Sprint 1 • Boucle de révolution synchrone & orbites
          </p>
        </div>
      </div>

      {/* Contrôles d'en-tête (Toggles) */}
      <div className="flex items-center gap-2 flex-wrap">
        {/* Toggle des orbites */}
        <button
          onClick={toggleShowOrbits}
          title={showOrbits ? 'Masquer les orbites' : 'Afficher les orbites'}
          className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium border transition-all ${
            showOrbits
              ? 'bg-slate-900/80 text-sky-400 border-sky-500/40 shadow-sm'
              : 'bg-slate-950/60 text-slate-500 border-slate-800'
          }`}
        >
          {showOrbits ? <Eye size={14} /> : <EyeOff size={14} />}
          <span className="hidden xs:inline">Orbites</span>
        </button>

        {/* Toggle Double Système d'Échelles (Logarithmique vs Réelle) */}
        <button
          onClick={toggleScaleMode}
          title="Basculer entre la vue ergonomique mobile et les proportions astronomiques réelles"
          className="flex items-center gap-2 px-3.5 py-1.5 rounded-lg text-xs font-semibold bg-slate-900/80 hover:bg-slate-850 text-slate-200 border border-slate-700/60 backdrop-blur-md shadow-md hover:border-sky-500/50 transition-all cursor-pointer"
        >
          <Sliders size={14} className="text-amber-400" />
          <span>Échelle :</span>
          <span className="text-sky-400 uppercase tracking-wider text-[11px]">
            {scaleMode === 'logarithmic' ? 'Ergonomique' : 'Proportions Réelles'}
          </span>
        </button>
      </div>
    </header>
  );
}
