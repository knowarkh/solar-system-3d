// src/components/ui/PlanetQuickBar.tsx
import { useEffect, useRef } from 'react';
import { useSolarStore } from '../../store/solarStore';
import { PLANETS_DATA, SUN_DATA, findMoonWithParent } from '../../data/planets';
import { formatLightTime } from '../../utils/formatters';
import type { BodyCategory } from '../../types/solar';
import { BottomSheet } from './BottomSheet';
import { HorizontalScrollStrip } from './HorizontalScrollStrip';
import { DEATH_STAR_ID } from '../canvas/DeathStar';
import {
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  ChevronDown,
  Orbit,
  X,
  Thermometer,
  Compass,
  Scale,
  Sparkles,
  Layers,
  Moon as MoonIcon,
  ArrowLeft,
} from 'lucide-react';

const ALL_BODIES = [SUN_DATA, ...PLANETS_DATA];

export function PlanetQuickBar() {
  const selectedPlanetId = useSolarStore((state) => state.selectedPlanetId);
  const selectedMissionId = useSolarStore((state) => state.selectedMissionId);
  const setSelectedPlanetId = useSolarStore((state) => state.setSelectedPlanetId);
  const setSelectedMissionId = useSolarStore((state) => state.setSelectedMissionId);
  const isCameraPanned = useSolarStore((state) => state.isCameraPanned);
  const requestRecenter = useSolarStore((state) => state.requestRecenter);
  const sheetSnap = useSolarStore((state) => state.sheetSnap);
  const setSheetSnap = useSolarStore((state) => state.setSheetSnap);
  const dockTab = useSolarStore((state) => state.dockTab);
  const togglePause = useSolarStore((state) => state.togglePause);
  const toggleShowOrbits = useSolarStore((state) => state.toggleShowOrbits);
  const toggleShowMissions = useSolarStore((state) => state.toggleShowMissions);
  const isHudHidden = useSolarStore((state) => state.isHudHidden);
  const toggleHudHidden = useSolarStore((state) => state.toggleHudHidden);
  const setHudHidden = useSolarStore((state) => state.setHudHidden);
  const showHelpModal = useSolarStore((state) => state.showHelpModal);
  const setShowHelpModal = useSolarStore((state) => state.setShowHelpModal);
  const toggleDeathStar = useSolarStore((state) => state.toggleDeathStar);
  const openGlossary = useSolarStore((state) => state.openGlossary);

  const isDeathStarSelected = selectedPlanetId === DEATH_STAR_ID;

  const buttonRefs = useRef<Map<string, HTMLButtonElement>>(new Map());

  const activeIndex = ALL_BODIES.findIndex((b) => b.id === selectedPlanetId);
  const activeBody = activeIndex !== -1 ? ALL_BODIES[activeIndex] : null;
  const activeMoonMatch = !activeBody && selectedPlanetId ? findMoonWithParent(selectedPlanetId) : null;
  const activeMoon = activeMoonMatch?.moon ?? null;
  const activeMoonParent = activeMoonMatch?.parent ?? null;

  const cycleSheetSnap = () => {
    setSheetSnap(sheetSnap === 'pill' ? 'half' : sheetSnap === 'half' ? 'full' : 'pill');
  };
  const snapButtonLabel =
    sheetSnap === 'pill' ? 'Détails' : sheetSnap === 'half' ? 'Agrandir' : 'Réduire';

  // Auto-scroll pour centrer le bouton de l'astre sélectionné (ou de la planète hôte d'une lune)
  useEffect(() => {
    const scrollTargetId = activeMoonParent?.id ?? selectedPlanetId;
    if (scrollTargetId) {
      const btn = buttonRefs.current.get(scrollTargetId);
      if (btn) {
        btn.scrollIntoView({ behavior: 'smooth', inline: 'center', block: 'nearest' });
      }
    } else {
      const globalBtn = buttonRefs.current.get('global-view');
      if (globalBtn) {
        globalBtn.scrollIntoView({ behavior: 'smooth', inline: 'center', block: 'nearest' });
      }
    }
  }, [selectedPlanetId, activeMoonParent?.id]);

  // Navigation séquentielle (astre précédent / suivant)
  const handlePrev = () => {
    if (activeIndex === -1 || activeIndex === 0) {
      setSelectedPlanetId(ALL_BODIES[ALL_BODIES.length - 1].id);
    } else {
      setSelectedPlanetId(ALL_BODIES[activeIndex - 1].id);
    }
  };

  const handleNext = () => {
    if (activeIndex === -1 || activeIndex === ALL_BODIES.length - 1) {
      setSelectedPlanetId(ALL_BODIES[0].id);
    } else {
      setSelectedPlanetId(ALL_BODIES[activeIndex + 1].id);
    }
  };

  // Raccourcis clavier (Desktop & Chromebook)
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Éviter d'intercepter les touches si l'utilisateur saisit du texte dans un champ
      if (['INPUT', 'TEXTAREA'].includes((e.target as HTMLElement)?.tagName)) return;

      if (e.key === 'ArrowRight') {
        e.preventDefault();
        if (activeIndex === -1 || activeIndex === ALL_BODIES.length - 1) {
          setSelectedPlanetId(ALL_BODIES[0].id);
        } else {
          setSelectedPlanetId(ALL_BODIES[activeIndex + 1].id);
        }
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        if (activeIndex === -1 || activeIndex === 0) {
          setSelectedPlanetId(ALL_BODIES[ALL_BODIES.length - 1].id);
        } else {
          setSelectedPlanetId(ALL_BODIES[activeIndex - 1].id);
        }
      } else if (e.key === 'Escape') {
        e.preventDefault();
        if (showHelpModal) {
          setShowHelpModal(false);
          return;
        }
        if (isHudHidden) {
          setHudHidden(false);
          return;
        }
        if (!selectedPlanetId && !selectedMissionId && isCameraPanned) {
          requestRecenter();
          return;
        }
        setSelectedPlanetId(null);
        setSelectedMissionId(null);
      } else if (e.code === 'Space') {
        e.preventDefault();
        togglePause();
      } else if (e.key.toLowerCase() === 'o') {
        e.preventDefault();
        toggleShowOrbits();
      } else if (e.key.toLowerCase() === 'm') {
        e.preventDefault();
        toggleShowMissions();
      } else if (e.key.toLowerCase() === 'h') {
        e.preventDefault();
        toggleHudHidden();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [
    activeIndex,
    selectedPlanetId,
    selectedMissionId,
    isCameraPanned,
    requestRecenter,
    showHelpModal,
    isHudHidden,
    setSelectedPlanetId,
    setSelectedMissionId,
    setShowHelpModal,
    setHudHidden,
    toggleHudHidden,
    togglePause,
    toggleShowOrbits,
    toggleShowMissions,
  ]);

  // Couleur d'accentuation dynamique
  const accentColor = activeBody?.color ?? activeMoon?.color ?? '#38bdf8';

  return (
    <div className="flex flex-col gap-2 max-w-full pointer-events-auto select-none">
      {/* 1C. BOTTOM-SHEET / SIDE INSPECTOR — EASTER EGG ÉTOILE NOIRE */}
      {isDeathStarSelected && (
        <BottomSheet
          accentColor="#4ade80"
          onClose={() => setSelectedPlanetId(null)}
          header={
            <div className="flex items-center justify-between gap-2">
              <div
                className="flex items-center gap-2 min-w-0 cursor-pointer flex-1"
                onClick={cycleSheetSnap}
                title="Appuyez ou glissez pour ajuster la fiche"
              >
                <span className="w-3.5 h-3.5 rounded-full shrink-0 bg-slate-400 ring-2 ring-emerald-400/60 shadow-lg" />
                <div className="flex items-baseline gap-1.5 truncate">
                  <h3 className="font-bold text-sm sm:text-base tracking-wide truncate text-slate-100">
                    Étoile Noire
                  </h3>
                  <span className="px-1.5 py-0.5 rounded-md text-[9px] font-mono uppercase tracking-wider border bg-emerald-500/20 text-emerald-300 border-emerald-500/40 shrink-0">
                    Ce n&apos;est pas une lune
                  </span>
                </div>
              </div>

              <div className="flex items-center gap-1 shrink-0">
                <button
                  onClick={cycleSheetSnap}
                  className="flex lg:hidden items-center gap-1 px-2 py-1 rounded-lg text-xs font-medium text-slate-300 hover:text-white bg-slate-800/60 hover:bg-slate-800 border border-slate-700/60 transition-all cursor-pointer"
                  aria-label={snapButtonLabel}
                >
                  <span className="hidden sm:inline text-[11px] font-mono">{snapButtonLabel}</span>
                  {sheetSnap === 'full' ? <ChevronDown size={14} /> : <ChevronUp size={14} />}
                </button>
                <button
                  onClick={() => setSelectedPlanetId(null)}
                  className="p-1.5 rounded-lg text-slate-400 hover:text-rose-300 hover:bg-rose-950/40 transition-colors cursor-pointer"
                  title="Revenir à la vue globale (Échap)"
                  aria-label="Fermer la fiche"
                >
                  <X size={16} />
                </button>
              </div>
            </div>
          }
        >
          <div className="flex flex-col gap-2.5 animate-in fade-in duration-200">
            <div className="flex items-start gap-2 bg-slate-950/50 p-2.5 rounded-xl border border-emerald-500/25">
              <Sparkles size={14} className="text-emerald-400 shrink-0 mt-0.5" />
              <p className="text-xs text-slate-200 leading-relaxed font-sans">
                Station spatiale de combat impériale de classe DS-1. Point faible classifié : un
                conduit d&apos;évacuation thermique de 2 mètres de large vulnérable aux torpilles à
                protons.
              </p>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-2 gap-2 text-[11px] font-mono text-slate-400">
              <div className="bg-slate-950/40 p-2 rounded-lg border border-slate-800/50">
                <span className="text-slate-500 block text-[10px]">RAYON</span>
                <span className="text-slate-200 font-bold block">80 km</span>
                <span className="text-emerald-400 text-[10px]">0,01× la Terre</span>
              </div>
              <div className="bg-slate-950/40 p-2 rounded-lg border border-slate-800/50">
                <span className="text-slate-500 block text-[10px]">ARMEMENT</span>
                <span className="text-slate-200 font-bold block">Superlaser</span>
                <span className="text-emerald-400 text-[10px]">Kyber Mk I</span>
              </div>
              <div className="bg-slate-950/40 p-2 rounded-lg border border-slate-800/50">
                <span className="text-slate-500 block text-[10px]">GRAVITÉ</span>
                <span className="text-slate-200 font-bold block">Artificielle</span>
                <span className="text-sky-400 text-[10px]">1,0 g (générateurs)</span>
              </div>
              <div className="bg-slate-950/40 p-2 rounded-lg border border-slate-800/50">
                <span className="text-slate-500 block text-[10px]">AFFILIATION</span>
                <span className="text-slate-200 font-bold block">Empire</span>
                <span className="text-slate-500 text-[10px]">Secteur classifié</span>
              </div>
            </div>

            <button
              onClick={toggleDeathStar}
              className="w-full py-2 px-3 rounded-xl text-xs font-semibold bg-emerald-500/15 hover:bg-emerald-500/25 text-emerald-200 border border-emerald-500/40 transition-all cursor-pointer"
            >
              Renvoyer en hyperespace
            </button>
          </div>
        </BottomSheet>
      )}

      {/* 1A. BOTTOM-SHEET TACTILE 3 CRANS — SATELLITE NATUREL (Lune sélectionnée) */}
      {activeMoon && activeMoonParent && (
        <BottomSheet
          accentColor={accentColor}
          onClose={() => setSelectedPlanetId(null)}
          header={
            <div className="flex items-center justify-between gap-2">
              <div
                className="flex items-center gap-2 min-w-0 cursor-pointer flex-1"
                onClick={cycleSheetSnap}
                title="Appuyez ou glissez pour ajuster la fiche"
              >
                <span
                  className="w-3 h-3 rounded-full shrink-0 shadow-lg ring-2 ring-white/20"
                  style={{ backgroundColor: activeMoon.color }}
                />
                <div className="flex items-baseline gap-1.5 truncate">
                  <h3
                    className="font-bold text-sm sm:text-base tracking-wide truncate"
                    style={{ color: activeMoon.color }}
                  >
                    {activeMoon.name}
                  </h3>
                  <span className="hidden xs:inline-block px-1.5 py-0.5 rounded-md text-[9px] font-mono uppercase tracking-wider border bg-indigo-500/20 text-indigo-300 border-indigo-500/40">
                    Lune de {activeMoonParent.name}
                  </span>
                </div>
              </div>

              <div className="flex items-center gap-1 shrink-0">
                <button
                  onClick={() => setSelectedPlanetId(activeMoonParent.id)}
                  className="flex items-center gap-1 px-2 py-1 rounded-lg text-[11px] font-medium text-sky-300 hover:text-white bg-sky-500/15 hover:bg-sky-500/30 border border-sky-500/40 transition-all cursor-pointer"
                  title={`Revenir à ${activeMoonParent.name}`}
                >
                  <ArrowLeft size={13} />
                  <span>{activeMoonParent.name}</span>
                </button>

                <button
                  onClick={cycleSheetSnap}
                  className="flex lg:hidden items-center gap-1 px-2 py-1 rounded-lg text-xs font-medium text-slate-300 hover:text-white bg-slate-800/60 hover:bg-slate-800 border border-slate-700/60 transition-all cursor-pointer"
                  aria-label={snapButtonLabel}
                >
                  <span className="hidden sm:inline text-[11px] font-mono">{snapButtonLabel}</span>
                  {sheetSnap === 'full' ? <ChevronDown size={14} /> : <ChevronUp size={14} />}
                </button>

                <button
                  onClick={() => setSelectedPlanetId(null)}
                  className="p-1.5 rounded-lg text-slate-400 hover:text-rose-300 hover:bg-rose-950/40 transition-colors ml-0.5 cursor-pointer"
                  title="Revenir à la vue globale (Échap)"
                  aria-label="Fermer la fiche"
                >
                  <X size={16} />
                </button>
              </div>
            </div>
          }
          subHeader={
            activeMoonParent.moons && activeMoonParent.moons.length > 1 ? (
              <HorizontalScrollStrip
                compact
                scrollStep={140}
                fadeFromClass="from-slate-900 via-slate-900/85"
                className="gap-1.5 lg:overflow-visible lg:flex-wrap pt-0.5"
                leftAriaLabel="Défiler les lunes vers la gauche"
                rightAriaLabel="Défiler les lunes vers la droite"
              >
                <span className="text-[10px] font-mono uppercase tracking-wider text-slate-500 flex items-center gap-1 shrink-0">
                  <MoonIcon size={11} /> Lunes :
                </span>
                {activeMoonParent.moons.map((m) => (
                  <button
                    key={m.id}
                    onClick={() => setSelectedPlanetId(m.id)}
                    className={`flex items-center gap-1.5 px-2 py-0.5 rounded-lg text-[11px] font-medium whitespace-nowrap transition-all cursor-pointer shrink-0 border ${
                      m.id === activeMoon.id
                        ? 'bg-sky-500/25 text-sky-200 border-sky-400/50'
                        : 'bg-slate-800/60 text-slate-300 border-slate-700/50 hover:text-white hover:bg-slate-800'
                    }`}
                  >
                    <span className="w-2 h-2 rounded-full shrink-0" style={{ backgroundColor: m.color }} />
                    <span>{m.name}</span>
                  </button>
                ))}
              </HorizontalScrollStrip>
            ) : undefined
          }
        >
          <div className="flex flex-col gap-2.5 animate-in fade-in duration-200">
            <div className="flex items-start gap-2 bg-slate-950/50 p-2.5 rounded-xl border border-slate-800/60">
              <Sparkles size={14} className="text-amber-400 shrink-0 mt-0.5" />
              <p className="text-xs text-slate-200 leading-relaxed font-sans">
                {activeMoon.funFact}
              </p>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-2 gap-2 text-[11px] font-mono text-slate-400">
              <div className="bg-slate-950/40 p-2 rounded-lg border border-slate-800/50">
                <span className="text-slate-500 block text-[10px] flex items-center gap-1">
                  <Scale size={11} className="text-slate-400" /> RAYON
                </span>
                <span className="text-slate-200 font-bold block">
                  {activeMoon.radiusKm.toLocaleString('fr-FR')} km
                </span>
                <span className="text-sky-400 text-[10px]">
                  {(activeMoon.radiusKm / 1737.4).toFixed(2)}× la Lune
                </span>
              </div>

              <div className="bg-slate-950/40 p-2 rounded-lg border border-slate-800/50">
                <span className="text-slate-500 block text-[10px] flex items-center gap-1">
                  <Compass size={11} className="text-slate-400" /> ORBITE
                </span>
                <span className="text-slate-200 font-bold block">
                  {activeMoon.orbitDistanceKm.toLocaleString('fr-FR')} km
                </span>
                <span className="text-amber-400 text-[10px]">
                  {formatLightTime(activeMoon.orbitDistanceKm)}
                </span>
              </div>

              <div className="bg-slate-950/40 p-2 rounded-lg border border-slate-800/50">
                <span className="text-slate-500 block text-[10px] flex items-center gap-1">
                  <Orbit size={11} className="text-slate-400" /> RÉVOLUTION
                </span>
                <span className="text-slate-200 font-bold block">
                  {Math.abs(activeMoon.orbitalPeriodDays).toLocaleString('fr-FR')} j
                </span>
                <span className="text-slate-500 text-[10px]">
                  {activeMoon.orbitalPeriodDays < 0 ? 'Orbite rétrograde' : 'Orbite prograde'}
                </span>
              </div>

              <div className="bg-slate-950/40 p-2 rounded-lg border border-slate-800/50">
                <span className="text-slate-500 block text-[10px] flex items-center gap-1">
                  <Thermometer size={11} className="text-slate-400" /> TEMP. &amp; SURFACE
                </span>
                <span className="text-slate-200 font-bold block">
                  {activeMoon.meanTemperatureC > 0 ? `+${activeMoon.meanTemperatureC}` : activeMoon.meanTemperatureC} °C
                </span>
                <span className="text-slate-500 text-[10px] truncate block">
                  {activeMoon.surfaceComposition.slice(0, 2).join(', ')}
                </span>
              </div>
            </div>
          </div>
        </BottomSheet>
      )}

      {/* 1B. BOTTOM-SHEET TACTILE 3 CRANS — PLANÈTE / SOLEIL */}
      {activeBody && (
        <BottomSheet
          accentColor={accentColor}
          onClose={() => setSelectedPlanetId(null)}
          header={
            <div className="flex items-center justify-between gap-2">
              <div
                className="flex items-center gap-2 min-w-0 cursor-pointer flex-1"
                onClick={cycleSheetSnap}
                title="Appuyez ou glissez pour ajuster la fiche"
              >
                <span
                  className="w-3.5 h-3.5 rounded-full shrink-0 shadow-lg ring-2 ring-white/20 animate-pulse"
                  style={{ backgroundColor: activeBody.color }}
                />

                <div className="flex items-baseline gap-1.5 truncate">
                  <h3
                    className="font-bold text-sm sm:text-base tracking-wide truncate"
                    style={{ color: activeBody.color }}
                  >
                    {activeBody.name}
                  </h3>

                  <span
                    className={`hidden xs:inline-block px-1.5 py-0.5 rounded-md text-[9px] font-mono uppercase tracking-wider border ${getCategoryBadgeColor(
                      activeBody.category
                    )}`}
                  >
                    {getCategoryLabel(activeBody.category)}
                  </span>
                </div>

                <div className="hidden sm:flex lg:hidden items-center gap-1.5 text-[11px] font-mono text-slate-300 pl-1">
                  <span className="px-1.5 py-0.5 bg-slate-800/80 rounded-md border border-slate-700/60">
                    {activeBody.earthComparison.radiusRatio > 0
                      ? `${activeBody.earthComparison.radiusRatio}× Terre`
                      : '1.0× Terre'}
                  </span>
                  {activeBody.earthComparison.distanceAU > 0 && (
                    <span className="px-1.5 py-0.5 bg-slate-800/80 rounded-md border border-slate-700/60 text-sky-300">
                      {activeBody.earthComparison.distanceAU} UA
                    </span>
                  )}
                </div>
              </div>

              <div className="flex items-center gap-1 shrink-0">
                <button
                  onClick={handlePrev}
                  className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800/80 transition-colors cursor-pointer"
                  title="Astre précédent (Flèche Gauche)"
                  aria-label="Astre précédent"
                >
                  <ChevronLeft size={16} />
                </button>
                <button
                  onClick={handleNext}
                  className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800/80 transition-colors cursor-pointer"
                  title="Astre suivant (Flèche Droite)"
                  aria-label="Astre suivant"
                >
                  <ChevronRight size={16} />
                </button>

                <button
                  onClick={cycleSheetSnap}
                  className="flex lg:hidden items-center gap-1 px-2 py-1 rounded-lg text-xs font-medium text-slate-300 hover:text-white bg-slate-800/60 hover:bg-slate-800 border border-slate-700/60 transition-all cursor-pointer"
                  title="Changer la hauteur de la fiche (Pilule / 40% / 85%)"
                  aria-label={snapButtonLabel}
                >
                  <span className="hidden sm:inline text-[11px] font-mono">{snapButtonLabel}</span>
                  {sheetSnap === 'full' ? <ChevronDown size={14} /> : <ChevronUp size={14} />}
                </button>

                <button
                  onClick={() => setSelectedPlanetId(null)}
                  className="p-1.5 rounded-lg text-slate-400 hover:text-rose-300 hover:bg-rose-950/40 transition-colors ml-0.5 cursor-pointer"
                  title="Revenir à la vue globale (Échap)"
                  aria-label="Fermer la fiche"
                >
                  <X size={16} />
                </button>
              </div>
            </div>
          }
          subHeader={
            activeBody.moons && activeBody.moons.length > 0 ? (
              <HorizontalScrollStrip
                compact
                scrollStep={140}
                fadeFromClass="from-slate-900 via-slate-900/85"
                className="gap-1.5 lg:overflow-visible lg:flex-wrap pt-0.5"
                leftAriaLabel="Défiler les satellites vers la gauche"
                rightAriaLabel="Défiler les satellites vers la droite"
              >
                <span className="text-[10px] font-mono uppercase tracking-wider text-slate-400 flex items-center gap-1 shrink-0">
                  <MoonIcon size={11} className="text-sky-400" /> Satellites :
                </span>
                {activeBody.moons.map((moon) => (
                  <button
                    key={moon.id}
                    onClick={() => setSelectedPlanetId(moon.id)}
                    className="flex items-center gap-1.5 px-2 py-0.5 rounded-lg text-[11px] font-medium whitespace-nowrap bg-slate-800/70 hover:bg-sky-500/25 text-slate-200 hover:text-sky-200 border border-slate-700/60 hover:border-sky-400/50 transition-all cursor-pointer shrink-0"
                    title={`Inspecter ${moon.name}`}
                  >
                    <span className="w-2 h-2 rounded-full shrink-0" style={{ backgroundColor: moon.color }} />
                    <span>{moon.name}</span>
                  </button>
                ))}
              </HorizontalScrollStrip>
            ) : undefined
          }
        >
          <div className="flex flex-col gap-2.5 animate-in fade-in duration-200">
            {/* Anecdote pédagogique marquante */}
            <div className="flex items-start gap-2 bg-slate-950/50 p-2.5 rounded-xl border border-slate-800/60">
              <Sparkles size={14} className="text-amber-400 shrink-0 mt-0.5" />
              <p className="text-xs text-slate-200 leading-relaxed font-sans">
                {activeBody.funFact}
              </p>
            </div>

            {/* Grille télémétrique complète avec repères relatifs à la Terre */}
            <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-2 gap-2 text-[11px] font-mono text-slate-400">
              {/* 1. Rayon */}
              <div className="bg-slate-950/40 p-2 rounded-lg border border-slate-800/50">
                <span className="text-slate-500 block text-[10px] flex items-center gap-1">
                  <Scale size={11} className="text-slate-400" /> RAYON
                </span>
                <span className="text-slate-200 font-bold block">
                  {activeBody.radiusKm.toLocaleString('fr-FR')} km
                </span>
                <span className="text-sky-400 text-[10px]">
                  {activeBody.earthComparison.radiusRatio}× la Terre
                </span>
              </div>

              {/* 2. Distance du Soleil */}
              <div className="bg-slate-950/40 p-2 rounded-lg border border-slate-800/50">
                <span className="text-slate-500 block text-[10px] flex items-center justify-between gap-1">
                  <span className="flex items-center gap-1">
                    <Compass size={11} className="text-slate-400" /> DISTANCE SOLEIL
                  </span>
                  <button
                    onClick={openGlossary}
                    className="text-sky-400/80 hover:text-sky-300 underline decoration-dotted cursor-pointer"
                    title="Qu'est-ce qu'une UA et le temps-lumière ?"
                  >
                    UA ?
                  </button>
                </span>
                <span className="text-slate-200 font-bold block">
                  {activeBody.orbitDistanceMillionKm > 0
                    ? `${activeBody.orbitDistanceMillionKm.toLocaleString('fr-FR')} M km`
                    : 'Origine (0 km)'}
                </span>
                <span className="text-amber-400 text-[10px] block truncate">
                  {activeBody.earthComparison.distanceAU > 0
                    ? `${activeBody.earthComparison.distanceAU} UA • ${formatLightTime(
                        activeBody.orbitDistanceMillionKm * 1_000_000
                      )}`
                    : '0 UA'}
                </span>
              </div>

              {/* 3. Période Orbitale */}
              <div className="bg-slate-950/40 p-2 rounded-lg border border-slate-800/50">
                <span className="text-slate-500 block text-[10px] flex items-center gap-1">
                  <Orbit size={11} className="text-slate-400" /> RÉVOLUTION
                </span>
                <span className="text-slate-200 font-bold block truncate">
                  {activeBody.earthComparison.orbitalPeriodHuman}
                </span>
                <span className="text-slate-500 text-[10px]">
                  {activeBody.orbitalPeriodDays > 0 ? `${activeBody.orbitalPeriodDays} j` : 'Centre'}
                </span>
              </div>

              {/* 4. Gravité de surface */}
              <div className="bg-slate-950/40 p-2 rounded-lg border border-slate-800/50">
                <span className="text-slate-500 block text-[10px] flex items-center gap-1">
                  <Scale size={11} className="text-slate-400" /> GRAVITÉ SURFACE
                </span>
                <span className="text-slate-200 font-bold block">
                  {activeBody.earthComparison.gravityRatio} g
                </span>
                <span className="text-emerald-400 text-[10px]">
                  {activeBody.earthComparison.gravityRatio === 1.0
                    ? 'Référence terrestre'
                    : `${Math.round(activeBody.earthComparison.gravityRatio * 100)}% de la Terre`}
                </span>
              </div>

              {/* 5. Température Moyenne */}
              <div className="col-span-2 sm:col-span-4 lg:col-span-2 bg-slate-950/40 p-2 rounded-lg border border-slate-800/50">
                <span className="text-slate-500 block text-[10px] flex items-center gap-1">
                  <Thermometer size={11} className="text-slate-400" /> TEMP. MOYENNE
                </span>
                <span className="text-slate-200 font-bold block">
                  {activeBody.meanTemperatureC > 0
                    ? `+${activeBody.meanTemperatureC}`
                    : activeBody.meanTemperatureC}{' '}
                  °C
                </span>
                <span className="text-slate-500 text-[10px] truncate block">
                  {activeBody.atmosphericComposition.slice(0, 2).join(', ')}
                </span>
              </div>
            </div>
          </div>
        </BottomSheet>
      )}

      {/* 2. CAROUSEL TACTILE HORIZONTAL AVEC DÉMARCATION PÉDAGOGIQUE & INDICATEURS DE SCROLL */}
      {dockTab === 'planets' && (
        <HorizontalScrollStrip
          className="gap-1.5 py-1.5 px-2 bg-slate-950/85 backdrop-blur-xl rounded-2xl border border-slate-800/90 shadow-xl"
          leftAriaLabel="Défiler les planètes vers la gauche"
          rightAriaLabel="Défiler les planètes vers la droite"
        >
          {/* Bouton Vue Globale (reset de la caméra) */}
          <button
            ref={(el) => {
              if (el) buttonRefs.current.set('global-view', el);
              else buttonRefs.current.delete('global-view');
            }}
            onClick={() => {
              if (!selectedPlanetId && !selectedMissionId && isCameraPanned) {
                requestRecenter();
                return;
              }
              setSelectedPlanetId(null);
              setSelectedMissionId(null);
            }}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap transition-all cursor-pointer shrink-0 ${
              selectedPlanetId === null
                ? 'bg-sky-500/25 text-sky-300 border border-sky-400/50 shadow-sm shadow-sky-500/20'
                : 'text-slate-400 hover:text-white hover:bg-slate-800/60 border border-transparent'
            }`}
            title="Vue panoramique de l'ensemble du système solaire (Échap)"
          >
            <Orbit size={14} className={selectedPlanetId === null ? 'text-sky-400' : 'text-slate-400'} />
            <span>Vue globale</span>
          </button>

          <div className="w-px h-4 bg-slate-800 shrink-0 mx-0.5" />

          {/* Bouton du Soleil */}
          <button
            ref={(el) => {
              if (el) buttonRefs.current.set('sun', el);
              else buttonRefs.current.delete('sun');
            }}
            onClick={() => setSelectedPlanetId(selectedPlanetId === 'sun' ? null : 'sun')}
            className={`flex items-center gap-2 px-3 py-1.5 rounded-xl text-xs font-medium whitespace-nowrap transition-all cursor-pointer shrink-0 ${
              selectedPlanetId === 'sun'
                ? 'bg-amber-500/25 text-amber-200 border border-amber-400/60 shadow-md shadow-amber-500/20 ring-1 ring-amber-400/30'
                : 'text-slate-300 hover:text-white hover:bg-slate-800/60 border border-transparent'
            }`}
          >
            <span
              className="w-2.5 h-2.5 rounded-full shrink-0 shadow-sm"
              style={{ backgroundColor: SUN_DATA.color }}
            />
            <span>{SUN_DATA.name}</span>
          </button>

          <div className="w-px h-4 bg-slate-800 shrink-0 mx-0.5" />

          {/* Planètes du système solaire avec séparateur pédagogique (Ceinture d'astéroïdes) */}
          {PLANETS_DATA.map((planet) => {
            const isSelected =
              selectedPlanetId === planet.id || activeMoonParent?.id === planet.id;
            const isBeforeAsteroids = planet.id === 'jupiter';

            return (
              <div key={planet.id} className="flex items-center gap-1.5 shrink-0">
                {/* Séparateur didactique : Ceinture d'astéroïdes entre Mars et Jupiter */}
                {isBeforeAsteroids && (
                  <div className="flex items-center gap-1 px-2 py-1 rounded-lg bg-slate-900/60 border border-dashed border-slate-700/60 text-[10px] font-mono text-slate-400 whitespace-nowrap shrink-0">
                    <Layers size={11} className="text-slate-400" />
                    <span>Ceinture d'astéroïdes</span>
                  </div>
                )}

                {/* Puce tactile de la planète */}
                <button
                  ref={(el) => {
                    if (el) buttonRefs.current.set(planet.id, el);
                    else buttonRefs.current.delete(planet.id);
                  }}
                  onClick={() => setSelectedPlanetId(isSelected ? null : planet.id)}
                  className={`flex items-center gap-2 px-3 py-1.5 rounded-xl text-xs font-medium whitespace-nowrap transition-all cursor-pointer shrink-0 ${
                    isSelected
                      ? 'bg-sky-500/30 text-sky-200 border border-sky-400/60 shadow-md shadow-sky-500/20 ring-1 ring-sky-400/30'
                      : 'text-slate-300 hover:text-white hover:bg-slate-800/60 border border-transparent'
                  }`}
                >
                  <span
                    className="w-2.5 h-2.5 rounded-full shrink-0 shadow-sm"
                    style={{ backgroundColor: planet.color }}
                  />
                  <span>{planet.name}</span>
                </button>
              </div>
            );
          })}
        </HorizontalScrollStrip>
      )}
    </div>
  );
}

function getCategoryLabel(category: BodyCategory): string {
  switch (category) {
    case 'star':
      return 'Étoile centrale';
    case 'terrestrial':
      return 'Tellurique';
    case 'gas_giant':
      return 'Géante gazeuse';
    case 'ice_giant':
      return 'Géante de glace';
    case 'moon':
      return 'Satellite naturel';
  }
}

function getCategoryBadgeColor(category: BodyCategory): string {
  switch (category) {
    case 'star':
      return 'bg-amber-500/20 text-amber-300 border-amber-500/40';
    case 'terrestrial':
      return 'bg-orange-500/20 text-orange-300 border-orange-500/40';
    case 'gas_giant':
      return 'bg-yellow-500/20 text-yellow-300 border-yellow-500/40';
    case 'ice_giant':
      return 'bg-cyan-500/20 text-cyan-300 border-cyan-500/40';
    case 'moon':
      return 'bg-indigo-500/20 text-indigo-300 border-indigo-500/40';
  }
}
