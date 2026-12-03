// src/components/ui/ChangelogTab.tsx
import { useState } from 'react';
import { Sparkles, ChevronDown, ChevronUp, Tag } from 'lucide-react';
import {
  APP_CHANGELOG,
  APP_VERSION,
  getReleaseChannel,
  type ChangelogChangeType,
  type ReleaseChannel,
} from '../../data/changelog';

const CHANGE_TYPE_META: Record<ChangelogChangeType, { label: string; style: string }> = {
  feat: {
    label: 'Nouveauté',
    style: 'bg-emerald-500/15 text-emerald-300 border-emerald-500/35',
  },
  fix: {
    label: 'Correctif',
    style: 'bg-amber-500/15 text-amber-300 border-amber-500/35',
  },
  perf: {
    label: 'Perf',
    style: 'bg-sky-500/15 text-sky-300 border-sky-500/35',
  },
  docs: {
    label: 'Guide',
    style: 'bg-indigo-500/15 text-indigo-300 border-indigo-500/35',
  },
};

const CHANNEL_LABELS: Record<ReleaseChannel, string> = {
  alpha: 'Alpha',
  beta: 'Bêta',
  rc: 'RC',
  stable: 'Stable',
};

function formatReleaseDate(isoDate: string): string {
  const parsed = new Date(`${isoDate}T00:00:00Z`);
  if (Number.isNaN(parsed.getTime())) return isoDate;
  return new Intl.DateTimeFormat('fr-FR', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    timeZone: 'UTC',
  }).format(parsed);
}

export function ChangelogTab() {
  const [showAll, setShowAll] = useState(false);

  const activeChannel = getReleaseChannel(APP_VERSION);
  const visibleReleases = showAll ? APP_CHANGELOG : APP_CHANGELOG.slice(0, 1);

  return (
    <div className="flex flex-col gap-3">
      {/* En-tête de version active + bascule historique */}
      <div className="flex flex-wrap items-center justify-between gap-2 bg-slate-950/60 p-3 rounded-xl border border-slate-800">
        <div className="flex flex-col gap-1">
          <div className="flex items-center gap-2 flex-wrap">
            <Sparkles size={14} className="text-amber-400" />
            <span className="text-xs font-mono font-bold uppercase tracking-wider text-slate-200">
              Version installée
            </span>
            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-sky-500/15 border border-sky-400/40 text-[10px] font-mono font-bold text-sky-300">
              <Tag size={10} />
              <span>
                v{APP_VERSION} • {CHANNEL_LABELS[activeChannel]}
              </span>
            </span>
          </div>
          <p className="text-[11px] text-slate-400">
            Journal embarqué disponible 100 % hors ligne.
          </p>
        </div>

        {APP_CHANGELOG.length > 1 && (
          <button
            type="button"
            onClick={() => setShowAll((prev) => !prev)}
            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 border border-slate-700/70 text-[11px] font-mono text-slate-300 hover:text-white transition-colors cursor-pointer"
          >
            {showAll ? (
              <>
                <ChevronUp size={13} />
                <span>Dernière</span>
              </>
            ) : (
              <>
                <ChevronDown size={13} />
                <span>Historique ({APP_CHANGELOG.length})</span>
              </>
            )}
          </button>
        )}
      </div>

      {/* Liste des notes de version */}
      <div className="flex flex-col gap-3">
        {visibleReleases.map((entry) => (
          <article
            key={entry.version}
            className="bg-slate-950/55 border border-slate-800/90 rounded-xl p-3.5 flex flex-col gap-2.5"
          >
            <div className="flex items-baseline justify-between gap-2 flex-wrap border-b border-slate-800/70 pb-2">
              <div className="flex items-center gap-2 flex-wrap">
                <span className="text-xs font-mono font-bold text-sky-300">v{entry.version}</span>
                <span className="px-1.5 py-0.5 rounded-md text-[9px] font-mono uppercase tracking-wider bg-slate-800 text-slate-300 border border-slate-700">
                  {CHANNEL_LABELS[entry.channel]}
                </span>
              </div>
              <time className="text-[10px] font-mono text-slate-500">
                {formatReleaseDate(entry.date)}
              </time>
            </div>

            <h4 className="text-xs font-semibold text-white leading-snug">{entry.title}</h4>

            <ul className="flex flex-col gap-2">
              {entry.changes.map((item, idx) => {
                const meta = CHANGE_TYPE_META[item.type];
                return (
                  <li key={`${entry.version}-${idx}`} className="flex items-start gap-2 text-xs">
                    <span
                      className={`px-1.5 py-0.5 rounded text-[9px] font-mono font-semibold uppercase tracking-wider border shrink-0 mt-0.5 ${meta.style}`}
                    >
                      {meta.label}
                    </span>
                    <span className="text-slate-300 leading-relaxed text-[11px]">{item.text}</span>
                  </li>
                );
              })}
            </ul>
          </article>
        ))}
      </div>
    </div>
  );
}
