'use client';

import Image from 'next/image';
import { IconPause, IconPlay } from '@/components/product/pdp/PdpIcons';
import { resolveVideoPosterUrl } from '@/lib/shared/video';
import { cn } from '@/lib/utils';
import {
  PDP_THUMB_MOBILE_ITEM_CLASS,
  PDP_THUMB_SIZES,
} from '@/lib/shared/breakpoints';

/**
 * Thumbnail video trong gallery PDP — icon play/pause đồng bộ player chính.
 *
 * @param {{
 *   videoUrl: string,
 *   fallbackPoster?: string,
 *   isActive?: boolean,
 *   isPlaying?: boolean,
 *   onClick?: () => void,
 *   desktop?: boolean,
 *   className?: string,
 * }} props
 */
export default function PdpVideoThumb({
  videoUrl,
  fallbackPoster = '',
  isActive = false,
  isPlaying = false,
  onClick,
  desktop = true,
  className,
}) {
  const posterSrc = resolveVideoPosterUrl(videoUrl, 'pdpThumb', fallbackPoster);
  const showPause = isActive && isPlaying;
  const iconClass = 'h-3 w-3';

  return (
    <button
      type="button"
      role="tab"
      aria-selected={isActive}
      aria-label={showPause ? 'Tạm dừng video' : 'Phát video'}
      onClick={onClick}
      className={cn(
        'relative shrink-0 overflow-hidden border-2 transition-colors duration-150 bg-brand-light',
        desktop
          ? cn('rounded-md', className)
          : cn('rounded-md', PDP_THUMB_MOBILE_ITEM_CLASS),
        isActive
          ? 'border-brand-primary'
          : desktop
            ? 'border-transparent hover:border-gray-300'
            : 'border-white/80',
      )}
    >
      {posterSrc ? (
        <Image
          src={posterSrc}
          alt=""
          fill
          sizes={PDP_THUMB_SIZES}
          quality={85}
          className="object-cover"
        />
      ) : (
        <span className="absolute inset-0 bg-gray-200" aria-hidden />
      )}

      <span className="pointer-events-none absolute inset-0 z-[1] flex items-center justify-center">
        {showPause ? (
          <IconPause
            className={cn('text-white drop-shadow-[0_1px_4px_rgba(0,0,0,0.5)]', iconClass)}
          />
        ) : (
          <IconPlay
            className={cn(
              'ml-0.5 text-white drop-shadow-[0_1px_4px_rgba(0,0,0,0.5)]',
              iconClass,
            )}
          />
        )}
      </span>
    </button>
  );
}
