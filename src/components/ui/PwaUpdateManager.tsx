// src/components/ui/PwaUpdateManager.tsx
import { useEffect, useRef, useState } from 'react';
import { useRegisterSW } from 'virtual:pwa-register/react';
import { ArrowRight, Loader2, RefreshCw, Sparkles, WifiOff, X } from 'lucide-react';
import { APP_CHANGELOG, APP_VERSION } from '../../data/changelog';
import { useSolarStore } from '../../store/solarStore';

const LAST_SEEN_VERSION_KEY = 'solar_system_3d_last_seen_version';
const DISMISSED_SW_AT_KEY = 'solar_system_3d_pwa_dismissed_at';
const DISMISSED_SW_SCRIPT_KEY = 'solar_system_3d_pwa_dismissed_sw';

const UPDATE_CHECK_INTERVAL_MS = 60 * 60 * 1000; // 1 heure
const VISIBILITY_THROTTLE_MS = 15 * 60 * 1000; // 15 minutes
const DISMISS_COOLDOWN_MS = 24 * 60 * 60 * 1000; // 24 heures

function isUpdateDismissed(waitingWorker: ServiceWorker | null): boolean {
  if (typeof window === 'undefined') return false;
  try {
    const rawAt = window.localStorage.getItem(DISMISSED_SW_AT_KEY);
    if (!rawAt) return false;
    const dismissedAt = Number(rawAt);
    if (!Number.isFinite(dismissedAt) || Date.now() - dismissedAt >= DISMISS_COOLDOWN_MS) {
      return false;
    }
    const dismissedScript = window.localStorage.getItem(DISMISSED_SW_SCRIPT_KEY) || '';
    const currentScript = waitingWorker?.scriptURL || '';
    if (dismissedScript && currentScript && dismissedScript !== currentScript) {
      return false;
    }
    return true;
  } catch {
    return false;
  }
}

function clearDismissedUpdate(): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.removeItem(DISMISSED_SW_AT_KEY);
    window.localStorage.removeItem(DISMISSED_SW_SCRIPT_KEY);
  } catch {
    // Ignore si localStorage indisponible
  }
}

/**
 * Gestionnaire du cycle de vie PWA (mode `prompt`) :
 * 1. Détecte les nouveaux Service Workers (au démarrage, à intervalle régulier et au retour au premier plan)
 *    et affiche une carte non intrusive pour actualiser sans couper l'exploration 3D (avec snooze 24 h).
 * 2. Signale discrètement la nouvelle version après rechargement avec un accès direct aux Notes de Version.
 * 3. Affiche un indicateur hors-ligne rétractable lorsque le cache local prend le relais.
 */
export function PwaUpdateManager() {
  const setHelpModalTab = useSolarStore((state) => state.setHelpModalTab);
  const setShowHelpModal = useSolarStore((state) => state.setShowHelpModal);

  const [isUpdating, setIsUpdating] = useState(false);
  const [showReleaseNotice, setShowReleaseNotice] = useState(false);
  const [isOffline, setIsOffline] = useState<boolean>(() =>
    typeof navigator !== 'undefined' ? !navigator.onLine : false
  );
  const [offlineDismissed, setOfflineDismissed] = useState(false);

  const cleanupSwListenersRef = useRef<(() => void) | null>(null);
  const registrationRef = useRef<ServiceWorkerRegistration | null>(null);
  const lastCheckAtRef = useRef<number>(0);

  const {
    needRefresh: [needRefresh, setNeedRefresh],
    updateServiceWorker,
  } = useRegisterSW({
    onNeedRefresh() {
      if (isUpdateDismissed(registrationRef.current?.waiting ?? null)) {
        setNeedRefresh(false);
      }
    },
    onRegisteredSW(_swUrl, registration) {
      if (!registration) return;
      registrationRef.current = registration;

      if (registration.waiting && !isUpdateDismissed(registration.waiting)) {
        setNeedRefresh(true);
      } else if (registration.waiting && isUpdateDismissed(registration.waiting)) {
        setNeedRefresh(false);
      }

      const checkForUpdate = () => {
        if (typeof navigator !== 'undefined' && !navigator.onLine) return;
        const now = Date.now();
        if (now - lastCheckAtRef.current < VISIBILITY_THROTTLE_MS) return;
        lastCheckAtRef.current = now;
        registration.update().catch(() => {
          // Mode hors-ligne ou erreur réseau transitoire : ignoré silencieusement
        });
      };

      // Vérification immédiate au lancement à froid (PWA mobile)
      checkForUpdate();

      const handleVisibilityChange = () => {
        if (document.visibilityState === 'visible') {
          checkForUpdate();
        }
      };

      const intervalId = window.setInterval(checkForUpdate, UPDATE_CHECK_INTERVAL_MS);
      document.addEventListener('visibilitychange', handleVisibilityChange);
      window.addEventListener('focus', checkForUpdate);

      cleanupSwListenersRef.current?.();
      cleanupSwListenersRef.current = () => {
        window.clearInterval(intervalId);
        document.removeEventListener('visibilitychange', handleVisibilityChange);
        window.removeEventListener('focus', checkForUpdate);
      };
    },
  });

  useEffect(() => {
    return () => {
      cleanupSwListenersRef.current?.();
    };
  }, []);

  // Suivi de l'état réseau (mode avion / hors-ligne)
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const handleOffline = () => {
      setIsOffline(true);
      setOfflineDismissed(false);
    };
    const handleOnline = () => {
      setIsOffline(false);
    };
    window.addEventListener('offline', handleOffline);
    window.addEventListener('online', handleOnline);
    return () => {
      window.removeEventListener('offline', handleOffline);
      window.removeEventListener('online', handleOnline);
    };
  }, []);

  // Détection d'une montée de version effective après rechargement (hors premier lancement)
  useEffect(() => {
    if (typeof window === 'undefined') return;
    let timerId: number | undefined;
    try {
      const previousVersion = window.localStorage.getItem(LAST_SEEN_VERSION_KEY);
      window.localStorage.setItem(LAST_SEEN_VERSION_KEY, APP_VERSION);

      const hasReleaseNotes = APP_CHANGELOG.some((entry) => entry.version === APP_VERSION);
      if (previousVersion !== null && previousVersion !== APP_VERSION && hasReleaseNotes) {
        timerId = window.setTimeout(() => {
          setShowReleaseNotice(true);
        }, 0);
      }
    } catch {
      // Ignore si localStorage indisponible
    }
    return () => {
      if (timerId !== undefined) {
        window.clearTimeout(timerId);
      }
    };
  }, []);

  const handleRefresh = async () => {
    setIsUpdating(true);
    clearDismissedUpdate();

    let reloaded = false;
    const triggerReload = () => {
      if (reloaded) return;
      reloaded = true;
      window.location.reload();
    };

    if ('serviceWorker' in navigator) {
      navigator.serviceWorker.addEventListener('controllerchange', triggerReload, { once: true });
    }

    // Filet de sécurité si `controllerchange` ne se déclenche pas
    const fallbackTimer = window.setTimeout(triggerReload, 1200);

    try {
      await updateServiceWorker(true);
      const waitingWorker = registrationRef.current?.waiting;
      if (waitingWorker) {
        waitingWorker.postMessage({ type: 'SKIP_WAITING' });
      }
    } catch {
      window.clearTimeout(fallbackTimer);
      triggerReload();
    }
  };

  const handleDismissUpdate = () => {
    try {
      window.localStorage.setItem(DISMISSED_SW_AT_KEY, String(Date.now()));
      const waitingScript = registrationRef.current?.waiting?.scriptURL || '';
      if (waitingScript) {
        window.localStorage.setItem(DISMISSED_SW_SCRIPT_KEY, waitingScript);
      }
    } catch {
      // Ignore si localStorage indisponible
    }
    setNeedRefresh(false);
  };

  const handleOpenReleaseNotes = () => {
    setShowReleaseNotice(false);
    setHelpModalTab('changelog');
    setShowHelpModal(true);
  };

  const showOfflineBanner = isOffline && !offlineDismissed;
  if (!needRefresh && !showReleaseNotice && !showOfflineBanner) {
    return null;
  }

  const releaseEntry = showReleaseNotice
    ? APP_CHANGELOG.find((entry) => entry.version === APP_VERSION)
    : undefined;

  return (
    <div className="fixed top-16 sm:top-20 inset-x-3 sm:inset-x-auto sm:left-4 sm:w-96 z-40 flex flex-col gap-2 pointer-events-none select-none">
      {/* 1. Notice post-mise à jour (après rechargement sur une nouvelle version) */}
      {showReleaseNotice && (
        <aside
          role="status"
          aria-live="polite"
          className="pointer-events-auto rounded-2xl border border-amber-400/40 bg-slate-900/95 backdrop-blur-xl p-3.5 shadow-2xl shadow-amber-500/10 flex items-start gap-3 animate-in fade-in duration-200"
        >
          <div className="w-9 h-9 rounded-xl bg-amber-500/15 border border-amber-400/35 flex items-center justify-center shrink-0 mt-0.5 text-amber-300">
            <Sparkles size={16} />
          </div>

          <div className="flex-1 min-w-0">
            <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-amber-300">
              Système Solaire 3D v{APP_VERSION} installée
            </span>
            <p className="text-xs text-slate-200 font-medium leading-snug mt-0.5 line-clamp-2">
              {releaseEntry?.title ?? 'Une nouvelle version vient d’être déployée.'}
            </p>
            <button
              type="button"
              onClick={handleOpenReleaseNotes}
              className="mt-1.5 inline-flex items-center gap-1 text-[11px] font-semibold text-sky-300 hover:text-sky-200 hover:underline cursor-pointer"
            >
              <span>Voir les nouveautés</span>
              <ArrowRight size={12} />
            </button>
          </div>

          <button
            type="button"
            onClick={() => setShowReleaseNotice(false)}
            aria-label="Fermer la notification de version"
            className="p-1 -m-1 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800/70 transition-colors cursor-pointer shrink-0"
          >
            <X size={15} />
          </button>
        </aside>
      )}

      {/* 2. Bandeau hors-ligne (cache local PWA actif) */}
      {showOfflineBanner && (
        <div
          role="status"
          aria-live="polite"
          className="pointer-events-auto flex items-center justify-between gap-3 px-3.5 py-2.5 rounded-2xl bg-slate-900/95 border border-amber-500/40 backdrop-blur-xl shadow-xl text-xs"
        >
          <div className="flex items-center gap-2.5 min-w-0">
            <WifiOff size={15} className="text-amber-400 shrink-0" />
            <span className="font-mono text-slate-200 truncate">
              Hors-ligne • Cache local actif
            </span>
          </div>
          <button
            type="button"
            onClick={() => setOfflineDismissed(true)}
            aria-label="Masquer l'indicateur hors-ligne"
            className="p-1 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800/70 transition-colors cursor-pointer shrink-0"
          >
            <X size={14} />
          </button>
        </div>
      )}

      {/* 3. Prompt de mise à jour PWA disponible */}
      {needRefresh && (
        <aside
          role="status"
          aria-live="polite"
          className="pointer-events-auto rounded-2xl border border-sky-400/45 bg-slate-900/95 backdrop-blur-xl p-3.5 shadow-2xl shadow-sky-500/15 ring-1 ring-sky-400/20 flex items-start gap-3 animate-in fade-in duration-200"
        >
          <div className="w-9 h-9 rounded-xl bg-sky-500/15 border border-sky-400/35 flex items-center justify-center shrink-0 mt-0.5 text-sky-300">
            <Sparkles size={16} />
          </div>

          <div className="flex-1 min-w-0">
            <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-sky-300">
              Mise à jour disponible
            </span>
            <h4 className="font-bold text-sm text-white leading-snug mt-0.5">
              Nouvelle version prête
            </h4>
            <p className="text-xs text-slate-300 mt-0.5 leading-relaxed">
              Actualisez pour profiter des dernières améliorations sans perdre le cache hors-ligne.
            </p>

            <div className="mt-2.5 flex items-center gap-2">
              <button
                type="button"
                disabled={isUpdating}
                onClick={handleRefresh}
                className="h-7 px-3 rounded-lg bg-sky-500 hover:bg-sky-400 disabled:opacity-60 text-slate-950 text-xs font-bold flex items-center gap-1.5 transition-colors cursor-pointer"
              >
                {isUpdating ? (
                  <Loader2 size={13} className="animate-spin" />
                ) : (
                  <RefreshCw size={13} />
                )}
                <span>{isUpdating ? 'Actualisation…' : 'Actualiser'}</span>
              </button>

              <button
                type="button"
                disabled={isUpdating}
                onClick={handleDismissUpdate}
                className="h-7 px-2.5 rounded-lg text-xs font-medium text-slate-400 hover:text-white hover:bg-slate-800/80 transition-colors cursor-pointer"
              >
                Plus tard
              </button>
            </div>
          </div>

          <button
            type="button"
            onClick={handleDismissUpdate}
            aria-label="Reporter la mise à jour"
            className="p-1 -m-1 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800/70 transition-colors cursor-pointer shrink-0"
          >
            <X size={15} />
          </button>
        </aside>
      )}
    </div>
  );
}
