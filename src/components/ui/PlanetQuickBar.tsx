// src/components/ui/PlanetQuickBar.tsx
import { useSolarStore } from '../../store/solarStore';
import { PLANETS_DATA, SUN_DATA } from '../../data/planets';
import { X } from 'lucide-react';

export function PlanetQuickBar() {
  const selectedPlanetId = useSolarStore((state) => state.selectedPlanetId);
  const setSelectedPlanetId = useSolarStore((state) => state.setSelectedPlanetId);

  const allBodies = [SUN_DATA, ...PLANETS_DATA];
  const activeBody = allBodies.find((b) => b.id === selectedPlanetId);

  return (
    <div className="flex flex-col gap-2 max-w-full pointer-events-auto">
      {/* Mini-fiche d'information synthétique lors de la sélection */}
      {activeBody && (
        <div className="bg-slate-900/90 backdrop-blur-md border border-slate-700/70 p-3 sm:p-4 rounded-2xl shadow-2xl flex items-center justify-between gap-3 text-white animate-in fade-in slide-in-from-bottom-2 duration-200">
          <div className="flex items-center gap-3 min-w-0">
            <div
              className="w-4 h-4 rounded-full shrink-0 shadow-md"
              style={{ backgroundColor: activeBody.color }}
            />
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <h3 className="font-bold text-sm sm:text-base text-sky-400 truncate">
                  {activeBody.name}
                </h3>
                <span className="text-[10px] text-slate-400 uppercase tracking-widest font-mono">
                  {activeBody.type}
                </span>
              </div>
              <p className="text-xs text-slate-300 truncate hidden sm:block">
                {activeBody.funFact}
              </p>
              <div className="flex items-center gap-3 text-[11px] font-mono text-slate-400 mt-0.5">
                <span>Rayon : {activeBody.radiusKm.toLocaleString('fr-FR')} km</span>
                {activeBody.orbitDistanceMillionKm > 0 && (
                  <span>Dist. Soleil : {activeBody.orbitDistanceMillionKm} M km</span>
                )}
                {activeBody.orbitalPeriodDays > 0 && (
                  <span>Période : {activeBody.orbitalPeriodDays} j</span>
                )}
              </div>
            </div>
          </div>

          <button
            onClick={() => setSelectedPlanetId(null)}
            className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors shrink-0 cursor-pointer"
            title="Désélectionner"
          >
            <X size={16} />
          </button>
        </div>
      )}

      {/* Barre de défilement horizontal tactile des planètes */}
      <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar py-1 px-1 bg-slate-950/70 backdrop-blur-md rounded-2xl border border-slate-800/80 shadow-lg">
        {allBodies.map((body) => {
          const isSelected = selectedPlanetId === body.id;
          return (
            <button
              key={body.id}
              onClick={() => setSelectedPlanetId(isSelected ? null : body.id)}
              className={`flex items-center gap-2 px-3 py-1.5 rounded-xl text-xs font-medium whitespace-nowrap transition-all cursor-pointer ${
                isSelected
                  ? 'bg-sky-500/25 text-sky-300 border border-sky-400/50 shadow-sm'
                  : 'text-slate-300 hover:text-white hover:bg-slate-800/60 border border-transparent'
              }`}
            >
              <span
                className="w-2.5 h-2.5 rounded-full shrink-0 shadow-sm"
                style={{ backgroundColor: body.color }}
              />
              <span>{body.name}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
