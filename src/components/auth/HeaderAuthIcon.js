'use client';

import Image from 'next/image';
import { cn } from '@/lib/utils';
import { useEffectiveAuthSession } from '@/hooks/useEffectiveAuthSession';
import {
  HEADER_AUTH_AVATAR_DISPLAY_PX,
  HEADER_AUTH_AVATAR_SRC,
  HEADER_AUTH_AVATAR_SRC_PX,
  HEADER_AUTH_ICON_PX,
} from '@/lib/shared/breakpoints';

export { HEADER_AUTH_AVATAR_SRC };

/**
 * @param {{ size?: number }} props
 */
function IconUserGuest({ size = HEADER_AUTH_ICON_PX }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className="block shrink-0"
      aria-hidden="true"
    >
      <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
      <circle cx="12" cy="7" r="4" />
    </svg>
  );
}

/**
 * Icon auth header — guest: SVG 22px · đã login: PNG 64px gốc scale CSS (sắc Retina, không recompress).
 *
 * @param {{ className?: string, initialLoggedIn?: boolean }} props
 */
export default function HeaderAuthIcon({ className, initialLoggedIn = false }) {
  const { isLoggedIn, sessionResolved } = useEffectiveAuthSession(initialLoggedIn);

  if (sessionResolved && isLoggedIn) {
    return (
      <Image
        src={HEADER_AUTH_AVATAR_SRC}
        alt=""
        width={HEADER_AUTH_AVATAR_SRC_PX}
        height={HEADER_AUTH_AVATAR_SRC_PX}
        sizes={`${HEADER_AUTH_AVATAR_DISPLAY_PX}px`}
        unoptimized
        className={cn('shrink-0 object-contain', className)}
        style={{
          width: HEADER_AUTH_AVATAR_DISPLAY_PX,
          height: HEADER_AUTH_AVATAR_DISPLAY_PX,
        }}
        aria-hidden="true"
      />
    );
  }

  return <IconUserGuest />;
}
