// src/components/ui/HorizontalScrollStrip.tsx
import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';

interface HorizontalScrollStripProps {
  children: ReactNode;
  className?: string;
  compact?: boolean;
  scrollStep?: number;
  fadeFromClass?: string;
  leftAriaLabel?: string;
  rightAriaLabel?: string;
}

export function HorizontalScrollStrip({
  children,
  className = '',
  compact = false,
  scrollStep = 220,
  fadeFromClass = 'from-slate-950 via-slate-950/85',
  leftAriaLabel = 'Défiler vers la gauche',
  rightAriaLabel = 'Défiler vers la droite',
}: HorizontalScrollStripProps) {
  const scrollRef = useRef<HTMLDivElement>(null);
  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(false);

  const updateScrollIndicators = useCallback(() => {
    const el = scrollRef.current;
    if (!el) return;
    setCanScrollLeft(el.scrollLeft > 4);
    setCanScrollRight(el.scrollLeft + el.clientWidth < el.scrollWidth - 4);
  }, []);

  useEffect(() => {
    const el = scrollRef.current;
    if (!el) return;
    updateScrollIndicators();
    const ro = new ResizeObserver(updateScrollIndicators);
    ro.observe(el);
    return () => ro.disconnect();
  }, [updateScrollIndicators, children]);

  const scrollBy = (offset: number) => {
    scrollRef.current?.scrollBy({ left: offset, behavior: 'smooth' });
  };

  const btnSize = compact ? 'w-5 h-5' : 'w-7 h-7';
  const iconSize = compact ? 12 : 15;
  const roundedL = compact ? 'rounded-l-lg' : 'rounded-l-2xl';
  const roundedR = compact ? 'rounded-r-lg' : 'rounded-r-2xl';

  return (
    <div className="relative flex items-center min-w-0 w-full">
      {canScrollLeft && (
        <div
          className={`absolute left-0 top-0 bottom-0 z-10 flex items-center pl-0.5 pr-3 ${roundedL} bg-gradient-to-r ${fadeFromClass} to-transparent pointer-events-none`}
        >
          <button
            type="button"
            onClick={() => scrollBy(-scrollStep)}
            aria-label={leftAriaLabel}
            className={`${btnSize} rounded-full flex items-center justify-center bg-slate-900/95 hover:bg-slate-800 text-sky-300 hover:text-white border border-slate-700/70 shadow-md cursor-pointer pointer-events-auto`}
          >
            <ChevronLeft size={iconSize} />
          </button>
        </div>
      )}

      <div
        ref={scrollRef}
        onScroll={updateScrollIndicators}
        className={`flex items-center overflow-x-auto no-scrollbar touch-pan-x scroll-smooth w-full ${className}`}
      >
        {children}
      </div>

      {canScrollRight && (
        <div
          className={`absolute right-0 top-0 bottom-0 z-10 flex items-center pr-0.5 pl-3 ${roundedR} bg-gradient-to-l ${fadeFromClass} to-transparent pointer-events-none`}
        >
          <button
            type="button"
            onClick={() => scrollBy(scrollStep)}
            aria-label={rightAriaLabel}
            className={`${btnSize} rounded-full flex items-center justify-center bg-slate-900/95 hover:bg-slate-800 text-sky-300 hover:text-white border border-slate-700/70 shadow-md cursor-pointer pointer-events-auto`}
          >
            <ChevronRight size={iconSize} />
          </button>
        </div>
      )}
    </div>
  );
}
