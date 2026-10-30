// src/components/ui/HelpModal.tsx
import { useSolarStore } from '../../store/solarStore';
import { X, HelpCircle, Move, ZoomIn, Hand, Keyboard, Sliders } from 'lucide-react';

export function HelpModal() {
  const showHelpModal = useSolarStore((state) => state.showHelpModal);
  const setShowHelpModal = useSolarStore((state) => state.setShowHelpModal);

  if (!showHelpModal) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md pointer-events-auto">
      <div className="bg-slate-900/95 border border-slate-700/80 rounded-2xl p-5 sm:p-6 max-w-lg w-full text-white shadow-2xl shadow-sky-500/10 flex flex-col gap-4 animate-in fade-in duration-200">
        {/* En-tête */}
        <div className="flex items-center justify-between border-b border-slate-800 pb-3">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-xl bg-sky-500/20 text-sky-400 border border-sky-500/30">
              <HelpCircle size={18} />
            </div>
            <div>
              <h2 className="text-base sm:text-lg font-bold">Guide des Commandes</h2>
              <p className="text-xs text-slate-400">Navigation & Raccourcis de l'atlas 3D</p>
            </div>
          </div>
          <button
            onClick={() => setShowHelpModal(false)}
            className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors cursor-pointer"
            aria-label="Fermer le guide"
          >
            <X size={18} />
          </button>
        </div>

        {/* 1. Gestes Tactiles Mobile */}
        <div className="flex flex-col gap-2">
          <h3 className="text-xs font-mono uppercase tracking-wider text-sky-400 flex items-center gap-1.5">
            <Hand size={14} /> Navigation Tactile (Smartphone / Tablette)
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 text-xs">
            <div className="bg-slate-950/60 p-2.5 rounded-xl border border-slate-800 flex flex-col gap-1">
              <span className="font-semibold text-slate-200 flex items-center gap-1">
                <Move size={12} className="text-sky-400" /> Glisser
              </span>
              <span className="text-slate-400 text-[11px]">Pivoter autour de l'astre ciblé</span>
            </div>
            <div className="bg-slate-950/60 p-2.5 rounded-xl border border-slate-800 flex flex-col gap-1">
              <span className="font-semibold text-slate-200 flex items-center gap-1">
                <ZoomIn size={12} className="text-sky-400" /> Pincer
              </span>
              <span className="text-slate-400 text-[11px]">Zoomer ou dézoomer la caméra</span>
            </div>
            <div className="bg-slate-950/60 p-2.5 rounded-xl border border-slate-800 flex flex-col gap-1">
              <span className="font-semibold text-slate-200 flex items-center gap-1">
                <Hand size={12} className="text-sky-400" /> Tap 3D
              </span>
              <span className="text-slate-400 text-[11px]">Cibler un astre directement</span>
            </div>
          </div>
        </div>

        {/* 2. Raccourcis Clavier */}
        <div className="flex flex-col gap-2">
          <h3 className="text-xs font-mono uppercase tracking-wider text-amber-400 flex items-center gap-1.5">
            <Keyboard size={14} /> Raccourcis Clavier (Desktop / Chromebook)
          </h3>
          <div className="grid grid-cols-2 gap-2 text-xs font-mono">
            <div className="bg-slate-950/60 p-2.5 rounded-xl border border-slate-800 flex items-center justify-between">
              <span className="text-slate-400">Pause / Lecture</span>
              <kbd className="px-2 py-0.5 rounded bg-slate-800 text-sky-300 border border-slate-700 text-[11px]">
                Espace
              </kbd>
            </div>
            <div className="bg-slate-950/60 p-2.5 rounded-xl border border-slate-800 flex items-center justify-between">
              <span className="text-slate-400">Vue globale</span>
              <kbd className="px-2 py-0.5 rounded bg-slate-800 text-sky-300 border border-slate-700 text-[11px]">
                Échap
              </kbd>
            </div>
            <div className="bg-slate-950/60 p-2.5 rounded-xl border border-slate-800 flex items-center justify-between">
              <span className="text-slate-400">Astre suivant/précédent</span>
              <span className="flex items-center gap-1">
                <kbd className="px-1.5 py-0.5 rounded bg-slate-800 text-sky-300 border border-slate-700 text-[11px]">
                  ←
                </kbd>
                <kbd className="px-1.5 py-0.5 rounded bg-slate-800 text-sky-300 border border-slate-700 text-[11px]">
                  →
                </kbd>
              </span>
            </div>
            <div className="bg-slate-950/60 p-2.5 rounded-xl border border-slate-800 flex items-center justify-between">
              <span className="text-slate-400">Afficher orbites</span>
              <kbd className="px-2 py-0.5 rounded bg-slate-800 text-sky-300 border border-slate-700 text-[11px]">
                O
              </kbd>
            </div>
          </div>
        </div>

        {/* 3. Double Système d'Échelles */}
        <div className="bg-slate-950/40 p-3 rounded-xl border border-slate-800 flex items-start gap-2.5 text-xs">
          <Sliders size={16} className="text-amber-400 shrink-0 mt-0.5" />
          <div className="flex flex-col gap-0.5 text-slate-300">
            <span className="font-semibold text-white">Double Système d'Échelles :</span>
            <p className="text-[11px] text-slate-400 leading-relaxed">
              Basculable depuis l'en-tête : l'échelle <strong>Ergonomique</strong> (logarithmique) rend toutes les planètes visibles au toucher ; l'échelle <strong>Réelle</strong> illustre le vertige du vide intersidéral authentique.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
