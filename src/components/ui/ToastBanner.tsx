// src/components/ui/ToastBanner.tsx
import { useEffect } from 'react';
import { useSolarStore } from '../../store/solarStore';

export function ToastBanner() {
  const toastMessage = useSolarStore((state) => state.toastMessage);
  const toastId = useSolarStore((state) => state.toastId);
  const clearToast = useSolarStore((state) => state.clearToast);

  useEffect(() => {
    if (!toastMessage) return;
    const timer = window.setTimeout(() => {
      clearToast();
    }, 1600);
    return () => window.clearTimeout(timer);
  }, [toastId, toastMessage, clearToast]);

  if (!toastMessage) return null;

  return (
    <div
      key={toastId}
      role="status"
      aria-live="polite"
      className="fixed top-14 sm:top-16 left-1/2 -translate-x-1/2 z-40 pointer-events-none select-none px-3.5 py-1.5 rounded-full bg-slate-900/90 backdrop-blur-xl border border-sky-500/35 text-xs font-medium text-sky-100 shadow-lg shadow-sky-500/10 whitespace-nowrap animate-in fade-in duration-150"
    >
      {toastMessage}
    </div>
  );
}
