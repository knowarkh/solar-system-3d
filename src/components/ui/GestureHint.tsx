// src/components/ui/GestureHint.tsx
import { useState, useEffect, useCallback } from 'react';
import { Sparkles, X, Move, ZoomIn } from 'lucide-react';

const STORAGE_KEY = 'solar_gesture_hint_dismissed';

export function GestureHint() {
  const [visible, setVisible] = useState(false);

  const dismiss = useCallback(() => {
    setVisible(false);
    sessionStorage.setItem(STORAGE_KEY, 'true');
  }, []);

  useEffect(() => {
    const isDismissed = sessionStorage.getItem(STORAGE_KEY);
    if (!isDismissed) {
      // Affichage doux après un léger délai initial
      const showTimer = setTimeout(() => setVisible(true), 1200);
      // Disparition automatique au bout de 7 secondes
      const autoDismissTimer = setTimeout(() => dismiss(), 7000);

      // Dismissal immédiat lors de la première interaction sur le document
      const handleFirstInteraction = () => {
        dismiss();
      };
      window.addEventListener('pointerdown', handleFirstInteraction, { once: true });

      return () => {
        clearTimeout(showTimer);
        clearTimeout(autoDismissTimer);
        window.removeEventListener('pointerdown', handleFirstInteraction);
      };
    }
  }, [dismiss]);

  if (!visible) return null;

  return (
    <div className="absolute top-20 sm:top-24 left-1/2 -translate-x-1/2 z-20 pointer-events-auto select-none transition-all duration-500 ease-out animate-in fade-in slide-in-from-top-4">
      <div className="flex items-center gap-2.5 px-3.5 py-2 rounded-2xl bg-slate-900/85 backdrop-blur-xl border border-sky-500/30 text-white shadow-2xl shadow-sky-500/10 text-xs">
        <Sparkles size={14} className="text-sky-400 shrink-0 animate-pulse" />
        
        <div className="flex items-center gap-2 text-slate-200 font-medium">
          <span className="flex items-center gap-1">
            <Move size={12} className="text-slate-400" />
            <span className="hidden xs:inline">Glissez pour</span> pivoter
          </span>
          <span className="text-slate-600">•</span>
          <span className="flex items-center gap-1">
            <ZoomIn size={12} className="text-slate-400" />
            Pincez pour zoomer
          </span>
          <span className="text-slate-600">•</span>
          <span>Touchez un astre</span>
        </div>

        <button
          onClick={dismiss}
          className="p-1 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors cursor-pointer ml-1"
          aria-label="Fermer l'indication"
        >
          <X size={13} />
        </button>
      </div>
    </div>
  );
}
