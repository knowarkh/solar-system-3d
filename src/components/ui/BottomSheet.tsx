// src/components/ui/BottomSheet.tsx
import { useRef, useState, type PointerEvent, type ReactNode } from 'react';
import { useSolarStore, type SheetSnap } from '../../store/solarStore';

interface BottomSheetProps {
  accentColor: string;
  header: ReactNode;
  subHeader?: ReactNode;
  children: ReactNode;
  onClose: () => void;
}

const SNAP_ORDER: SheetSnap[] = ['pill', 'half', 'full'];

export function BottomSheet({
  accentColor,
  header,
  subHeader,
  children,
  onClose,
}: BottomSheetProps) {
  const sheetSnap = useSolarStore((state) => state.sheetSnap);
  const setSheetSnap = useSolarStore((state) => state.setSheetSnap);

  const [dragOffsetY, setDragOffsetY] = useState(0);
  const [isDragging, setIsDragging] = useState(false);

  const dragStartYRef = useRef<number | null>(null);
  const hasMovedRef = useRef(false);

  const handlePointerDown = (e: PointerEvent<HTMLDivElement>) => {
    e.stopPropagation();
    e.currentTarget.setPointerCapture(e.pointerId);
    dragStartYRef.current = e.clientY;
    hasMovedRef.current = false;
    setIsDragging(true);
    setDragOffsetY(0);
  };

  const handlePointerMove = (e: PointerEvent<HTMLDivElement>) => {
    if (dragStartYRef.current === null) return;
    const deltaY = e.clientY - dragStartYRef.current;
    if (Math.abs(deltaY) > 6) {
      hasMovedRef.current = true;
    }
    // Amortissement léger pour le retour visuel pendant le glissement
    const clamped = Math.max(-90, Math.min(90, deltaY * 0.45));
    setDragOffsetY(clamped);
  };

  const finishDrag = (e: PointerEvent<HTMLDivElement>) => {
    if (dragStartYRef.current === null) return;
    const deltaY = e.clientY - dragStartYRef.current;
    dragStartYRef.current = null;
    setIsDragging(false);
    setDragOffsetY(0);

    if (e.currentTarget.hasPointerCapture(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId);
    }

    // Simple tap sur la poignée : alterner entre les 3 niveaux
    if (!hasMovedRef.current) {
      const nextIndex = (SNAP_ORDER.indexOf(sheetSnap) + 1) % SNAP_ORDER.length;
      setSheetSnap(SNAP_ORDER[nextIndex]);
      return;
    }

    const currentIndex = SNAP_ORDER.indexOf(sheetSnap);

    // Glissement vers le haut -> ouvrir un cran supplémentaire
    if (deltaY < -36) {
      const nextIndex = Math.min(currentIndex + 1, SNAP_ORDER.length - 1);
      setSheetSnap(SNAP_ORDER[nextIndex]);
      return;
    }

    // Glissement vers le bas -> replier d'un cran (ou fermer depuis le mode pilule)
    if (deltaY > 36) {
      if (currentIndex === 0 && deltaY > 65) {
        onClose();
      } else {
        const prevIndex = Math.max(currentIndex - 1, 0);
        setSheetSnap(SNAP_ORDER[prevIndex]);
      }
    }
  };

  const heightClass =
    sheetSnap === 'pill'
      ? 'max-h-40'
      : sheetSnap === 'half'
        ? 'max-h-[40dvh]'
        : 'max-h-[82dvh]';

  return (
    <div
      className={`bg-slate-900/92 backdrop-blur-2xl border rounded-2xl shadow-2xl flex flex-col text-white overflow-hidden pointer-events-auto select-none lg:fixed lg:right-4 lg:top-20 lg:w-[360px] lg:max-h-[calc(100dvh-12rem)] lg:z-20 ${
        isDragging ? '' : 'transition-[max-height,transform] duration-300 ease-out'
      } ${heightClass}`}
      style={{
        borderColor: `${accentColor}55`,
        boxShadow: `0 16px 36px -12px ${accentColor}25, 0 0 1px 1px ${accentColor}30`,
        transform: dragOffsetY !== 0 ? `translateY(${dragOffsetY}px)` : undefined,
      }}
    >
      {/* Poignée tactile de glissement vertical (mobile/tablette uniquement) */}
      <div
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={finishDrag}
        onPointerCancel={finishDrag}
        className="w-full flex lg:hidden flex-col items-center pt-2 pb-1.5 cursor-grab active:cursor-grabbing touch-none shrink-0"
        title="Glissez vers le haut ou le bas (Pilule / Fiche 40% / Détails 85%)"
        role="slider"
        aria-label="Hauteur de la fiche"
        aria-valuemin={0}
        aria-valuemax={2}
        aria-valuenow={SNAP_ORDER.indexOf(sheetSnap)}
        aria-valuetext={
          sheetSnap === 'pill' ? 'Repliée' : sheetSnap === 'half' ? 'Mi-hauteur' : 'Complète'
        }
        tabIndex={0}
      >
        <span className="w-10 h-1 rounded-full bg-slate-500/70" />
      </div>

      {/* En-tête toujours visible (mode pilule, mi-hauteur, complet et Side Inspector desktop) */}
      <div className="px-3 pb-2.5 pt-0 lg:pt-3.5 sm:px-4 sm:pb-3 flex flex-col gap-2 shrink-0">
        {header}
        {subHeader}
      </div>

      {/* Corps scrollable : conditionnel sur mobile (crans 40% / 85%), toujours déployé en Side Inspector sur desktop */}
      <div
        className={`px-3 pb-3 sm:px-4 sm:pb-4 pt-2 border-t border-slate-800/80 overflow-y-auto space-scrollbar touch-pan-y flex-1 ${
          sheetSnap === 'pill' ? 'hidden lg:block' : 'block'
        }`}
      >
        {children}
      </div>
    </div>
  );
}
