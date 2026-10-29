// src/components/ui/PlanetQuickBar.tsx
import { useEffect, useRef } from 'react';
import { useSolarStore } from '../../store/solarStore';
import { PLANETS_DATA, SUN_DATA } from '../../data/planets';
import { ChevronLeft, ChevronRight, Orbit, X, Thermometer } from 'lucide-react';

export function PlanetQuickBar() {
  const selectedPlanetId = useSolarStore((state) => state.selectedPlanetId);
  const setSelectedPlanetId = useSolarStore((state) => state.setSelectedPlanetId);

  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const buttonRefs = useRef<Map<string, HTMLButtonElement>>(new Map());

  const allBodies = [SUN_DATA, ...PLANETS_DATA];
  const activeIndex = allBodies.findIndex((b) => b.id === selectedPlanetId);
  const activeBody = activeIndex !== -1 ? allBodies[activeIndex] : null;

  // Auto-scroll pour centrer le bouton de l'astre sélectionné dans le carousel
  useEffect(() => {
    if (selectedPlanetId) {
      const btn = buttonRefs.current.get(selectedPlanetId);
      if (btn) {
        btn.scrollIntoView({ behavior: 'smooth', inline: 'center', block: 'nearest' });
      }
    } else {
      // Défilement vers le bouton Vue Globale si désélectionné
      const globalBtn = buttonRefs.current.get('global-view');
      if (globalBtn) {
        globalBtn.scrollIntoView({ behavior: 'smooth', inline: 'center', block: 'nearest' });
      }
    }
  }, [selectedPlanetId]);

  // Navigation séquentielle (planète précédente / suivante)
  const handlePrev = () => {
    if (activeIndex === -1 || activeIndex === 0) {
      setSelectedPlanetId(allBodies[allBodies.length - 1].id);
    } else {
      setSelectedPlanetId(allBodies[activeIndex - 1].id);
    }
  };

  const handleNext = () => {
    if (activeIndex === -1 || activeIndex === allBodies.length - 1) {
      setSelectedPlanetId(allBodies[0].id);
    } else {
      setSelectedPlanetId(allBodies[activeIndex + 1].id);
    }
  };

  return (
    <div className="flex flex-col gap-2.5 max-w-full pointer-events-auto select-none">
      {/* 1. FICHE D'IDENTITÉ TACTILE RÉTRACTABLE (Mode focus actif) */}
      {activeBody && (
        <div className="bg-slate-900/90 backdrop-blur-xl border border-sky-500/30 p-3.5 sm:p-4 rounded-2xl shadow-2xl flex flex-col gap-2.5 text-white animate-in fade-in slide-in-from-bottom-2 duration-300">
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-2.5 min-w-0">
              <span
                className="w-3.5 h-3.5 rounded-full shrink-0 shadow-lg ring-2 ring-white/20 animate-pulse"
                style={{ backgroundColor: activeBody.color }}
              />
              <div className="flex items-baseline gap-2 truncate">
                <h3 className="font-bold text-base sm:text-lg text-sky-400 tracking-wide truncate">
                  {activeBody.name}
                </h3>
                <span className="text-[11px] text-slate-400 uppercase tracking-widest font-mono">
                  {activeBody.type === 'star' ? 'Étoile centrale' : 'Planète'}
                </span>
              </div>
            </div>

            {/* Commandes rapides : précédent, suivant & désélection */}
            <div className="flex items-center gap-1 shrink-0">
              <button
                onClick={handlePrev}
                className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors cursor-pointer"
                title="Astre précédent"
                aria-label="Astre précédent"
              >
                <ChevronLeft size={16} />
              </button>
              <button
                onClick={handleNext}
                className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors cursor-pointer"
                title="Astre suivant"
                aria-label="Astre suivant"
              >
                <ChevronRight size={16} />
              </button>
              <button
                onClick={() => setSelectedPlanetId(null)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-rose-950/40 hover:text-rose-300 transition-colors ml-1 cursor-pointer"
                title="Revenir à la vue globale"
                aria-label="Fermer la fiche"
              >
                <X size={16} />
              </button>
            </div>
          </div>

          {/* Anecdote pédagogique marquante */}
          <p className="text-xs text-slate-300 line-clamp-2 leading-relaxed">
            {activeBody.funFact}
          </p>

          {/* Grille télémétrique / caractéristiques orbitales */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-1 border-t border-slate-800/80 text-[11px] font-mono text-slate-400">
            <div>
              <span className="text-slate-500 block text-[10px]">RAYON</span>
              <span className="text-slate-200">{activeBody.radiusKm.toLocaleString('fr-FR')} km</span>
            </div>
            <div>
              <span className="text-slate-500 block text-[10px]">DISTANCE DU SOLEIL</span>
              <span className="text-slate-200">
                {activeBody.orbitDistanceMillionKm > 0
                  ? `${activeBody.orbitDistanceMillionKm} M km`
                  : 'Origine (0 km)'}
              </span>
            </div>
            <div>
              <span className="text-slate-500 block text-[10px]">PÉRIODE ORBITALE</span>
              <span className="text-slate-200">
                {activeBody.orbitalPeriodDays > 0 ? `${activeBody.orbitalPeriodDays} jours` : '—'}
              </span>
            </div>
            <div className="flex items-center gap-1">
              <Thermometer size={12} className="text-slate-500" />
              <div>
                <span className="text-slate-500 block text-[10px]">TEMP. MOYENNE</span>
                <span className="text-slate-200">{activeBody.meanTemperatureC} °C</span>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 2. CAROUSEL TACTILE HORIZONTAL DES PLANÈTES */}
      <div className="relative flex items-center">
        <div
          ref={scrollContainerRef}
          className="flex items-center gap-1.5 overflow-x-auto no-scrollbar py-1.5 px-2 bg-slate-950/80 backdrop-blur-xl rounded-2xl border border-slate-800 shadow-xl w-full scroll-smooth"
        >
          {/* Bouton Vue Globale (reset de la caméra sur le système) */}
          <button
            ref={(el) => {
              if (el) buttonRefs.current.set('global-view', el);
              else buttonRefs.current.delete('global-view');
            }}
            onClick={() => setSelectedPlanetId(null)}
            className={`flex items-center gap-2 px-3 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap transition-all cursor-pointer shrink-0 ${
              selectedPlanetId === null
                ? 'bg-sky-500/25 text-sky-300 border border-sky-400/50 shadow-sm shadow-sky-500/20'
                : 'text-slate-400 hover:text-white hover:bg-slate-800/60 border border-transparent'
            }`}
            title="Vue panoramique du système solaire"
          >
            <Orbit size={14} className={selectedPlanetId === null ? 'text-sky-400' : 'text-slate-400'} />
            <span>Vue globale</span>
          </button>

          <div className="w-px h-4 bg-slate-800 shrink-0 mx-0.5" />

          {/* Puces tactiles de chaque corps céleste */}
          {allBodies.map((body) => {
            const isSelected = selectedPlanetId === body.id;
            return (
              <button
                key={body.id}
                ref={(el) => {
                  if (el) buttonRefs.current.set(body.id, el);
                  else buttonRefs.current.delete(body.id);
                }}
                onClick={() => setSelectedPlanetId(isSelected ? null : body.id)}
                className={`flex items-center gap-2 px-3 py-1.5 rounded-xl text-xs font-medium whitespace-nowrap transition-all cursor-pointer shrink-0 ${
                  isSelected
                    ? 'bg-sky-500/30 text-sky-200 border border-sky-400/60 shadow-md shadow-sky-500/20 ring-1 ring-sky-400/30'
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
    </div>
  );
}
