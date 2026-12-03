// src/components/ui/MissionPanel.tsx
import { useMemo } from 'react';
import { useSolarStore, type MissionFilter } from '../../store/solarStore';
import { MISSIONS_DATA, findMissionById } from '../../data/missions';
import type { MissionStatus, MissionType } from '../../types/mission';
import { BottomSheet } from './BottomSheet';
import { HorizontalScrollStrip } from './HorizontalScrollStrip';
import {
  Rocket,
  X,
  ChevronUp,
  ChevronDown,
  Sparkles,
  Calendar,
  Compass,
  Flag,
  Building2,
  Route,
} from 'lucide-react';

const STATUS_TABS: { id: MissionFilter; label: string; dotColor?: string }[] = [
  { id: 'all', label: 'Toutes' },
  { id: 'past', label: 'Passées', dotColor: '#F59E0B' },
  { id: 'present', label: 'En cours', dotColor: '#2DD4BF' },
  { id: 'future', label: 'À venir', dotColor: '#A78BFA' },
];

export function MissionPanel() {
  const showMissions = useSolarStore((state) => state.showMissions);
  const missionFilter = useSolarStore((state) => state.missionFilter);
  const setMissionFilter = useSolarStore((state) => state.setMissionFilter);
  const selectedMissionId = useSolarStore((state) => state.selectedMissionId);
  const setSelectedMissionId = useSolarStore((state) => state.setSelectedMissionId);
  const setShowMissions = useSolarStore((state) => state.setShowMissions);
  const dockTab = useSolarStore((state) => state.dockTab);
  const sheetSnap = useSolarStore((state) => state.sheetSnap);
  const setSheetSnap = useSolarStore((state) => state.setSheetSnap);
  const openGlossary = useSolarStore((state) => state.openGlossary);

  const filteredMissions = useMemo(() => {
    if (missionFilter === 'all') return MISSIONS_DATA;
    return MISSIONS_DATA.filter((m) => m.status === missionFilter);
  }, [missionFilter]);

  const activeMission = selectedMissionId ? findMissionById(selectedMissionId) ?? null : null;

  const cycleSheetSnap = () => {
    setSheetSnap(sheetSnap === 'pill' ? 'half' : sheetSnap === 'half' ? 'full' : 'pill');
  };
  const snapButtonLabel =
    sheetSnap === 'pill' ? 'Détails' : sheetSnap === 'half' ? 'Agrandir' : 'Réduire';

  if (!showMissions) return null;

  const accentColor = activeMission?.color ?? '#38bdf8';

  return (
    <div className="flex flex-col gap-2 max-w-full pointer-events-auto select-none animate-in fade-in slide-in-from-bottom-2 duration-200">
      {/* 1. FICHE D'IDENTITÉ BOTTOM-SHEET 3 CRANS DE LA MISSION SÉLECTIONNÉE */}
      {activeMission && (
        <BottomSheet
          accentColor={accentColor}
          onClose={() => setSelectedMissionId(null)}
          header={
            <div className="flex items-center justify-between gap-2">
              <div
                className="flex items-center gap-2 min-w-0 cursor-pointer flex-1"
                onClick={cycleSheetSnap}
                title="Appuyez ou glissez pour ajuster la fiche mission"
              >
                <span
                  className="w-3 h-3 rounded-full shrink-0 shadow-lg ring-2 ring-white/20 animate-pulse"
                  style={{ backgroundColor: activeMission.color }}
                />
                <div className="flex items-baseline gap-1.5 truncate">
                  <h3
                    className="font-bold text-sm sm:text-base tracking-wide truncate"
                    style={{ color: activeMission.color }}
                  >
                    {activeMission.name}
                  </h3>
                  <span
                    className={`hidden xs:inline-block px-1.5 py-0.5 rounded-md text-[9px] font-mono uppercase tracking-wider border ${getStatusBadgeClass(
                      activeMission.status
                    )}`}
                  >
                    {getStatusLabel(activeMission.status)}
                  </span>
                </div>

                <div className="hidden sm:flex lg:hidden items-center gap-1.5 text-[11px] font-mono text-slate-300 pl-1">
                  <span className="px-1.5 py-0.5 bg-slate-800/80 rounded-md border border-slate-700/60">
                    {activeMission.agency}
                  </span>
                  <span className="px-1.5 py-0.5 bg-slate-800/80 rounded-md border border-slate-700/60 text-sky-300">
                    {activeMission.launchYear}
                    {activeMission.endYear ? `–${activeMission.endYear}` : ''}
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
                  onClick={() => setSelectedMissionId(null)}
                  className="p-1.5 rounded-lg text-slate-400 hover:text-rose-300 hover:bg-rose-950/40 transition-colors cursor-pointer"
                  title="Fermer la fiche mission (Échap)"
                  aria-label="Fermer la fiche mission"
                >
                  <X size={16} />
                </button>
              </div>
            </div>
          }
        >
          <div className="flex flex-col gap-2.5 animate-in fade-in duration-200">
            <p className="text-xs text-slate-200 leading-relaxed">{activeMission.summary}</p>

            <div className="flex items-start gap-2 bg-slate-950/50 p-2.5 rounded-xl border border-slate-800/60">
              <Sparkles size={14} className="text-amber-400 shrink-0 mt-0.5" />
              <p className="text-xs text-slate-200 leading-relaxed">
                <span className="font-semibold text-amber-300">Fait clé : </span>
                {activeMission.keyDiscovery}
              </p>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-2 gap-2 text-[11px] font-mono text-slate-400">
              <div className="bg-slate-950/40 p-2 rounded-lg border border-slate-800/50">
                <span className="text-slate-500 block text-[10px] flex items-center gap-1">
                  <Building2 size={11} className="text-slate-400" /> AGENCE
                </span>
                <span className="text-slate-200 font-bold block truncate">
                  {activeMission.agency}
                </span>
                <span className="text-sky-400 text-[10px]">{getTypeLabel(activeMission.type)}</span>
              </div>

              <div className="bg-slate-950/40 p-2 rounded-lg border border-slate-800/50">
                <span className="text-slate-500 block text-[10px] flex items-center gap-1">
                  <Calendar size={11} className="text-slate-400" /> LANCEMENT
                </span>
                <span className="text-slate-200 font-bold block">
                  {activeMission.launchYear}
                  {activeMission.endYear ? ` – ${activeMission.endYear}` : ''}
                </span>
                <span className="text-slate-500 text-[10px]">
                  {getStatusLabel(activeMission.status)}
                </span>
              </div>

              <div className="bg-slate-950/40 p-2 rounded-lg border border-slate-800/50">
                <span className="text-slate-500 block text-[10px] flex items-center gap-1">
                  <Flag size={11} className="text-slate-400" /> OBJECTIF
                </span>
                <span className="text-slate-200 font-bold block truncate">
                  {activeMission.primaryTargetLabel}
                </span>
                <span className="text-emerald-400 text-[10px]">Cible principale</span>
              </div>

              <div className="bg-slate-950/40 p-2 rounded-lg border border-slate-800/50">
                <span className="text-slate-500 block text-[10px] flex items-center justify-between gap-1">
                  <span className="flex items-center gap-1">
                    <Compass size={11} className="text-slate-400" /> POSITION
                  </span>
                  <button
                    onClick={openGlossary}
                    className="text-sky-400/80 hover:text-sky-300 underline decoration-dotted cursor-pointer"
                    title="Ouvrir le glossaire (UA, temps-lumière, L2...)"
                  >
                    UA ?
                  </button>
                </span>
                <span className="text-slate-200 font-bold block truncate">
                  {activeMission.distanceLabel}
                </span>
                <span className="text-amber-400 text-[10px] truncate block">
                  {activeMission.lightTimeLabel}
                </span>
              </div>
            </div>

            {/* Jalons clés / Assistances gravitationnelles */}
            {activeMission.waypoints.length > 0 && (
              <div className="flex flex-col gap-1.5 bg-slate-950/40 p-2.5 rounded-xl border border-slate-800/60">
                <span className="text-[10px] font-mono uppercase tracking-wider text-slate-400 flex items-center gap-1">
                  <Route size={11} className="text-sky-400" /> Étapes clés de la trajectoire
                </span>
                <HorizontalScrollStrip
                  compact
                  scrollStep={180}
                  fadeFromClass="from-slate-950 via-slate-950/85"
                  className="gap-1.5 pb-0.5"
                  leftAriaLabel="Défiler les étapes vers la gauche"
                  rightAriaLabel="Défiler les étapes vers la droite"
                >
                  {activeMission.waypoints.map((wp, idx) => (
                    <div
                      key={`${activeMission.id}-step-${idx}`}
                      className="flex flex-col px-2 py-1 rounded-lg bg-slate-900/80 border border-slate-800 shrink-0 max-w-[190px]"
                      title={wp.eventDescription}
                    >
                      <span className="text-[11px] font-semibold text-slate-200 truncate">
                        {wp.targetName}
                      </span>
                      <span className="text-[10px] font-mono text-slate-400">
                        {wp.date} • {wp.distanceAU} UA
                      </span>
                    </div>
                  ))}
                </HorizontalScrollStrip>
              </div>
            )}
          </div>
        </BottomSheet>
      )}

      {/* 2. BARRE DE FILTRE TEMPOREL (Passées / En cours / À venir) & SÉLECTEUR DE SONDES */}
      {dockTab === 'missions' && (
        <div className="flex flex-col gap-1.5 bg-slate-950/85 backdrop-blur-xl rounded-2xl border border-slate-800/90 p-2 shadow-xl">
        {/* Ligne 1 : Filtres d'époque */}
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-1 overflow-x-auto no-scrollbar touch-pan-x">
            <span className="text-[10px] font-mono uppercase tracking-wider text-slate-400 flex items-center gap-1 pr-1 shrink-0">
              <Rocket size={12} className="text-sky-400" /> Missions :
            </span>
            {STATUS_TABS.map((tab) => {
              const isActive = missionFilter === tab.id;
              return (
                <button
                  key={tab.id}
                  onClick={() => setMissionFilter(tab.id)}
                  className={`flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-[11px] font-medium whitespace-nowrap transition-all cursor-pointer shrink-0 border ${
                    isActive
                      ? 'bg-sky-500/25 text-sky-200 border-sky-400/50'
                      : 'bg-slate-900/70 text-slate-400 border-slate-800 hover:text-white hover:bg-slate-800/80'
                  }`}
                >
                  {tab.dotColor && (
                    <span
                      className="w-1.5 h-1.5 rounded-full shrink-0"
                      style={{ backgroundColor: tab.dotColor }}
                    />
                  )}
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </div>

          <button
            onClick={() => setShowMissions(false)}
            className="p-1 rounded-lg text-slate-500 hover:text-slate-200 hover:bg-slate-800/80 transition-colors cursor-pointer shrink-0"
            title="Masquer le calque des missions spatiales"
            aria-label="Masquer les missions"
          >
            <X size={14} />
          </button>
        </div>

        {/* Ligne 2 : Carousel des sondes filtrées avec indicateurs de scroll */}
        <HorizontalScrollStrip
          compact
          scrollStep={200}
          className="gap-1.5"
          leftAriaLabel="Défiler les missions vers la gauche"
          rightAriaLabel="Défiler les missions vers la droite"
        >
          {filteredMissions.map((mission) => {
            const isSelected = selectedMissionId === mission.id;
            return (
              <button
                key={mission.id}
                onClick={() => setSelectedMissionId(isSelected ? null : mission.id)}
                className={`flex items-center gap-1.5 px-2.5 py-1 rounded-xl text-xs font-medium whitespace-nowrap transition-all cursor-pointer shrink-0 border ${
                  isSelected
                    ? 'bg-slate-800/95 text-white shadow-md'
                    : 'bg-slate-900/60 text-slate-300 border-slate-800/80 hover:text-white hover:bg-slate-800/70'
                }`}
                style={
                  isSelected
                    ? {
                        borderColor: `${mission.color}99`,
                        boxShadow: `0 0 12px -2px ${mission.color}40`,
                      }
                    : undefined
                }
              >
                <span
                  className="w-2 h-2 rounded-full shrink-0"
                  style={{ backgroundColor: mission.color }}
                />
                <span>{mission.name}</span>
                <span className="text-[10px] font-mono text-slate-500">{mission.launchYear}</span>
              </button>
            );
          })}
        </HorizontalScrollStrip>
      </div>
      )}
    </div>
  );
}

function getStatusLabel(status: MissionStatus): string {
  switch (status) {
    case 'past':
      return 'Historique';
    case 'present':
      return 'En cours';
    case 'future':
      return 'À venir';
  }
}

function getStatusBadgeClass(status: MissionStatus): string {
  switch (status) {
    case 'past':
      return 'bg-amber-500/20 text-amber-300 border-amber-500/40';
    case 'present':
      return 'bg-teal-500/20 text-teal-300 border-teal-500/40';
    case 'future':
      return 'bg-violet-500/20 text-violet-300 border-violet-500/40';
  }
}

function getTypeLabel(type: MissionType): string {
  switch (type) {
    case 'probe':
      return 'Sonde spatiale';
    case 'telescope':
      return 'Télescope spatial';
    case 'rover':
      return 'Astromobile (Rover)';
    case 'crewed':
      return 'Vol habité';
  }
}
