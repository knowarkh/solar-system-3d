// src/components/ui/HelpModal.tsx
import { useSolarStore } from '../../store/solarStore';
import { GLOSSARY_ENTRIES } from '../../data/glossary';
import {
  X,
  HelpCircle,
  Move,
  ZoomIn,
  Hand,
  Keyboard,
  Sliders,
  BookOpen,
  History,
  Mail,
} from 'lucide-react';
import { ChangelogTab } from './ChangelogTab';
import { ContactTab } from './ContactTab';
import { APP_VERSION } from '../../data/changelog';

export function HelpModal() {
  const showHelpModal = useSolarStore((state) => state.showHelpModal);
  const helpModalTab = useSolarStore((state) => state.helpModalTab);
  const setShowHelpModal = useSolarStore((state) => state.setShowHelpModal);
  const setHelpModalTab = useSolarStore((state) => state.setHelpModalTab);

  if (!showHelpModal) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md pointer-events-auto"
      onClick={() => setShowHelpModal(false)}
    >
      <div
        className="bg-slate-900/95 border border-slate-700/80 rounded-2xl p-5 sm:p-6 max-w-lg w-full max-h-[85vh] text-white shadow-2xl shadow-sky-500/10 flex flex-col gap-4 animate-in fade-in duration-200"
        onClick={(e) => e.stopPropagation()}
      >
        {/* En-tête */}
        <div className="flex items-center justify-between border-b border-slate-800 pb-3 shrink-0">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-xl bg-sky-500/20 text-sky-400 border border-sky-500/30">
              {helpModalTab === 'controls' && <HelpCircle size={18} />}
              {helpModalTab === 'glossary' && <BookOpen size={18} />}
              {helpModalTab === 'changelog' && <History size={18} />}
              {helpModalTab === 'contact' && <Mail size={18} />}
            </div>
            <div>
              <h2 className="text-base sm:text-lg font-bold flex items-center gap-2">
                <span>
                  {helpModalTab === 'controls' && 'Guide des Commandes'}
                  {helpModalTab === 'glossary' && 'Glossaire Spatial'}
                  {helpModalTab === 'changelog' && 'Notes de Version'}
                  {helpModalTab === 'contact' && 'Contact & Retours'}
                </span>
                <span className="text-[10px] font-mono font-semibold px-1.5 py-0.5 rounded-md bg-sky-500/15 text-sky-300 border border-sky-400/35">
                  v{APP_VERSION}
                </span>
              </h2>
              <p className="text-xs text-slate-400">
                {helpModalTab === 'controls' && "Navigation & Raccourcis de l'atlas 3D"}
                {helpModalTab === 'glossary' && 'Comprendre les unités et termes astronomiques'}
                {helpModalTab === 'changelog' && 'Nouveautés et historique des versions'}
                {helpModalTab === 'contact' && 'Signaler un bug, suggérer une idée ou écrire'}
              </p>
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

        {/* Sélecteur 4 onglets : Commandes / Glossaire / Versions / Contact */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-1 p-1 rounded-xl bg-slate-950/70 border border-slate-800 shrink-0">
          <button
            onClick={() => setHelpModalTab('controls')}
            className={`flex items-center justify-center gap-1.5 py-1.5 px-2 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
              helpModalTab === 'controls'
                ? 'bg-sky-500/25 text-sky-200 border border-sky-400/50'
                : 'text-slate-400 hover:text-white border border-transparent'
            }`}
          >
            <Keyboard size={13} />
            <span>Commandes</span>
          </button>
          <button
            onClick={() => setHelpModalTab('glossary')}
            className={`flex items-center justify-center gap-1.5 py-1.5 px-2 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
              helpModalTab === 'glossary'
                ? 'bg-sky-500/25 text-sky-200 border border-sky-400/50'
                : 'text-slate-400 hover:text-white border border-transparent'
            }`}
          >
            <BookOpen size={13} />
            <span>Glossaire</span>
          </button>
          <button
            onClick={() => setHelpModalTab('changelog')}
            className={`flex items-center justify-center gap-1.5 py-1.5 px-2 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
              helpModalTab === 'changelog'
                ? 'bg-sky-500/25 text-sky-200 border border-sky-400/50'
                : 'text-slate-400 hover:text-white border border-transparent'
            }`}
          >
            <History size={13} />
            <span>Versions</span>
          </button>
          <button
            onClick={() => setHelpModalTab('contact')}
            className={`flex items-center justify-center gap-1.5 py-1.5 px-2 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
              helpModalTab === 'contact'
                ? 'bg-sky-500/25 text-sky-200 border border-sky-400/50'
                : 'text-slate-400 hover:text-white border border-transparent'
            }`}
          >
            <Mail size={13} />
            <span>Contact</span>
          </button>
        </div>

        {/* Contenu scrollable */}
        <div className="overflow-y-auto space-scrollbar pr-1.5 flex flex-col gap-4">
          {helpModalTab === 'controls' ? (
            <>
              {/* 1. Gestes Tactiles Mobile */}
              <div className="flex flex-col gap-2">
                <h3 className="text-xs font-mono uppercase tracking-wider text-sky-400 flex items-center gap-1.5">
                  <Hand size={14} /> Navigation Tactile (Smartphone / Tablette)
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                  <div className="bg-slate-950/60 p-2.5 rounded-xl border border-slate-800 flex flex-col gap-1">
                    <span className="font-semibold text-slate-200 flex items-center gap-1">
                      <Move size={12} className="text-sky-400" /> Glisser (1 doigt)
                    </span>
                    <span className="text-slate-400 text-[11px]">
                      Pivoter autour du système ou de l'astre ciblé
                    </span>
                  </div>
                  <div className="bg-slate-950/60 p-2.5 rounded-xl border border-slate-800 flex flex-col gap-1">
                    <span className="font-semibold text-slate-200 flex items-center gap-1">
                      <Move size={12} className="text-sky-400" /> Glisser (2 doigts)
                    </span>
                    <span className="text-slate-400 text-[11px]">
                      Déplacer latéralement en vue globale
                    </span>
                  </div>
                  <div className="bg-slate-950/60 p-2.5 rounded-xl border border-slate-800 flex flex-col gap-1">
                    <span className="font-semibold text-slate-200 flex items-center gap-1">
                      <ZoomIn size={12} className="text-sky-400" /> Pincer
                    </span>
                    <span className="text-slate-400 text-[11px]">
                      Zoomer ou dézoomer la caméra
                    </span>
                  </div>
                  <div className="bg-slate-950/60 p-2.5 rounded-xl border border-slate-800 flex flex-col gap-1">
                    <span className="font-semibold text-slate-200 flex items-center gap-1">
                      <Hand size={12} className="text-sky-400" /> Tap 3D
                    </span>
                    <span className="text-slate-400 text-[11px]">
                      Cibler un astre ou une sonde
                    </span>
                  </div>
                </div>
              </div>

              {/* 2. Raccourcis Clavier & Souris */}
              <div className="flex flex-col gap-2">
                <h3 className="text-xs font-mono uppercase tracking-wider text-amber-400 flex items-center gap-1.5">
                  <Keyboard size={14} /> Souris & Clavier (Desktop / Chromebook)
                </h3>
                <div className="grid grid-cols-2 gap-2 text-xs font-mono">
                  <div className="col-span-2 bg-slate-950/60 p-2.5 rounded-xl border border-slate-800 flex items-center justify-between gap-2">
                    <span className="text-slate-400">Déplacement latéral (vue globale)</span>
                    <span className="flex items-center gap-1 shrink-0">
                      <kbd className="px-1.5 py-0.5 rounded bg-slate-800 text-sky-300 border border-slate-700 text-[11px]">
                        Clic droit
                      </kbd>
                      <kbd className="px-1.5 py-0.5 rounded bg-slate-800 text-sky-300 border border-slate-700 text-[11px]">
                        Maj+Glisser
                      </kbd>
                      <kbd className="px-1.5 py-0.5 rounded bg-slate-800 text-sky-300 border border-slate-700 text-[11px]">
                        ZQSD
                      </kbd>
                    </span>
                  </div>
                  <div className="bg-slate-950/60 p-2.5 rounded-xl border border-slate-800 flex items-center justify-between">
                    <span className="text-slate-400">Pause / Lecture</span>
                    <kbd className="px-2 py-0.5 rounded bg-slate-800 text-sky-300 border border-slate-700 text-[11px]">
                      Espace
                    </kbd>
                  </div>
                  <div className="bg-slate-950/60 p-2.5 rounded-xl border border-slate-800 flex items-center justify-between">
                    <span className="text-slate-400">Vue globale / Recentrer</span>
                    <kbd className="px-2 py-0.5 rounded bg-slate-800 text-sky-300 border border-slate-700 text-[11px]">
                      Échap
                    </kbd>
                  </div>
                  <div className="bg-slate-950/60 p-2.5 rounded-xl border border-slate-800 flex items-center justify-between">
                    <span className="text-slate-400">Astre préc./suiv.</span>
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
                    <span className="text-slate-400">Orbites / Missions</span>
                    <span className="flex items-center gap-1">
                      <kbd className="px-1.5 py-0.5 rounded bg-slate-800 text-sky-300 border border-slate-700 text-[11px]">
                        O
                      </kbd>
                      <kbd className="px-1.5 py-0.5 rounded bg-slate-800 text-sky-300 border border-slate-700 text-[11px]">
                        M
                      </kbd>
                    </span>
                  </div>
                  <div className="col-span-2 bg-slate-950/60 p-2.5 rounded-xl border border-slate-800 flex items-center justify-between">
                    <span className="text-slate-400">Mode Immersion (masquer l'interface)</span>
                    <kbd className="px-2 py-0.5 rounded bg-slate-800 text-sky-300 border border-slate-700 text-[11px]">
                      H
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
                    Basculable depuis l'en-tête : l'échelle <strong>Ergonomique</strong> place les
                    orbites dans un plan plat et rend toutes les planètes visibles au toucher ;
                    l'échelle <strong>Réelle</strong> applique les distances linéaires, les tailles
                    planétaires proportionnelles (Soleil compressé) ainsi que les{' '}
                    <strong>vraies inclinaisons orbitales</strong> par rapport au plan de
                    l'écliptique (ex. Mercure 7°, Vénus 3,4°).
                  </p>
                </div>
              </div>
            </>
          ) : helpModalTab === 'glossary' ? (
            <div className="flex flex-col gap-2">
              {GLOSSARY_ENTRIES.map((entry) => (
                <div
                  key={entry.id}
                  className="bg-slate-950/55 p-3 rounded-xl border border-slate-800/80 flex flex-col gap-1"
                >
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="text-xs font-bold text-sky-300">{entry.term}</h3>
                    {entry.shortLabel && (
                      <span className="px-1.5 py-0.5 rounded bg-slate-800/90 text-[10px] font-mono text-amber-300 border border-slate-700/70">
                        {entry.shortLabel}
                      </span>
                    )}
                  </div>
                  <p className="text-[11px] text-slate-300 leading-relaxed">{entry.definition}</p>
                  {entry.example && (
                    <p className="text-[10px] font-mono text-slate-400 pt-0.5">
                      Ex. {entry.example}
                    </p>
                  )}
                </div>
              ))}
            </div>
          ) : helpModalTab === 'changelog' ? (
            <ChangelogTab />
          ) : (
            <ContactTab />
          )}
        </div>
      </div>
    </div>
  );
}
