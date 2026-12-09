// src/components/ui/GestureHint.tsx
import { useState, useEffect } from 'react';
import { Sparkles, X, Move, ZoomIn, Hand } from 'lucide-react';
import { useSolarStore } from '../../store/solarStore';

export function GestureHint() {
  const isCameraPanned = useSolarStore((state) => state.isCameraPanned);
  const [isVisible, setIsVisible] = useState(true);
  const [isFadingOut, setIsFadingOut] = useState(false);

  useEffect(() => {
    // Déclenche l'animation de sortie douce après 6 secondes
    const fadeTimer = setTimeout(() => {
      setIsFadingOut(true);
    }, 6000);

    // Démonte le composant du DOM une fois la transition CSS terminée (6.5s)
    const removeTimer = setTimeout(() => {
      setIsVisible(false);
    }, 6500);

    return () => {
      clearTimeout(fadeTimer);
      clearTimeout(removeTimer);
    };
  }, []);

  const handleDismiss = () => {
    setIsFadingOut(true);
    setTimeout(() => setIsVisible(false), 300);
  };

  if (!isVisible || isCameraPanned) return null;

  return (
    <div
      className={`absolute top-16 sm:top-20 left-1/2 -translate-x-1/2 z-30 pointer-events-auto select-none transition-all duration-300 ease-out ${
        isFadingOut ? 'opacity-0 -translate-y-2 pointer-events-none' : 'opacity-100 translate-y-0'
      }`}
    >
      <div className="flex items-center gap-2 sm:gap-3 px-3.5 py-2 rounded-2xl bg-slate-900/90 backdrop-blur-xl border border-sky-500/40 text-white shadow-2xl shadow-sky-500/15 text-xs">
        <Sparkles size={14} className="text-sky-400 shrink-0 animate-pulse" />

        <div className="flex items-center gap-2 sm:gap-3 text-slate-200 font-medium">
          <span className="flex items-center gap-1.5">
            <Move size={12} className="text-sky-400" />
            <span>Glissez pour pivoter</span>
          </span>
          <span className="text-slate-600">•</span>
          <span className="flex items-center gap-1.5">
            <ZoomIn size={12} className="text-sky-400" />
            <span>Pincez pour zoomer</span>
          </span>
          <span className="text-slate-600 hidden xs:inline">•</span>
          <span className="hidden xs:flex items-center gap-1.5">
            <Hand size={12} className="text-sky-400" />
            <span>Touchez un astre</span>
          </span>
        </div>

        <button
          onClick={handleDismiss}
          className="p-1 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors cursor-pointer ml-1"
          aria-label="Fermer l'indication"
          title="Fermer"
        >
          <X size={13} />
        </button>
      </div>
    </div>
  );
}
