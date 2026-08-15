import { cn } from '@/lib/utils';
import {
  HERO_NAV_BTN_BASE_CLASS,
  HERO_NAV_BTN_NEXT_POSITION_CLASS,
  HERO_NAV_BTN_PREV_POSITION_CLASS,
  HERO_NAV_BTN_STATIC_CLASS,
} from '@/lib/shared/breakpoints';

/**
 * Nav hero tĩnh — pixel-perfect với HeroSlider (button + reset style).
 * @param {{ slideCount?: number }} props
 */
export default function HeroNavStatic({ slideCount = 1 }) {
  return (
    <div className="absolute inset-0 z-20 pointer-events-none" aria-hidden="true">
      <button
        type="button"
        tabIndex={-1}
        aria-hidden="true"
        className={cn(
          HERO_NAV_BTN_BASE_CLASS,
          HERO_NAV_BTN_PREV_POSITION_CLASS,
          HERO_NAV_BTN_STATIC_CLASS,
        )}
      >
        <svg width="22" height="22" viewBox="0 0 24 24" fill="none"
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
        className={cn(
          HERO_NAV_BTN_BASE_CLASS,
          HERO_NAV_BTN_NEXT_POSITION_CLASS,
          HERO_NAV_BTN_STATIC_CLASS,
        )}
      >
        <svg width="22" height="22" viewBox="0 0 24 24" fill="none"
          stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"
          aria-hidden="true">
          <line x1="5" y1="12" x2="19" y2="12" />
          <polyline points="13 6 19 12 13 18" />
        </svg>
      </button>

      <div className="absolute bottom-4 lg:bottom-8 left-1/2 -translate-x-1/2 z-20 flex items-center gap-2.5">
        {Array.from({ length: slideCount }).map((_, i) => (
          <span
            key={i}
            className={cn(
              'rounded-full flex-shrink-0',
              i === 0 ? 'w-6 h-2.5 bg-white' : 'w-2.5 h-2.5 bg-white/50',
            )}
          />
        ))}
      </div>
    </div>
  );
}
