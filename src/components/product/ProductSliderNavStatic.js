import { cn } from '@/lib/utils';
import { getProductSliderNavClasses } from '@/lib/shared/breakpoints';

/**
 * Nav product slider tĩnh — iPad + desktop, khớp vị trí/kích thước ProductSlider.
 *
 * @param {{ variant?: 'ipad' | 'desktop' }} props
 */
export default function ProductSliderNavStatic({ variant = 'desktop' }) {
  const { top, prev, next } = getProductSliderNavClasses(variant);

  const btnClass = cn(
    'flex absolute -translate-y-1/2 pointer-events-none',
    'items-center justify-center',
    'w-7 h-7 rounded-full',
    'bg-brand-primary border-0 p-0 shadow-md text-white',
  );

  return (
    <div className="absolute inset-0 z-10 pointer-events-none" aria-hidden="true">
      <button
        type="button"
        tabIndex={-1}
        aria-hidden="true"
        className={cn(btnClass, top, prev)}
      >
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none"
          stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"
          aria-hidden="true">
          <line x1="19" y1="12" x2="5" y2="12" />
          <polyline points="11 18 5 12 11 6" />
        </svg>
      </button>

      <button
        type="button"
        tabIndex={-1}
        aria-hidden="true"
        className={cn(btnClass, top, next)}
      >
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none"
          stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"
          aria-hidden="true">
          <line x1="5" y1="12" x2="19" y2="12" />
          <polyline points="13 6 19 12 13 18" />
        </svg>
      </button>
    </div>
  );
}
