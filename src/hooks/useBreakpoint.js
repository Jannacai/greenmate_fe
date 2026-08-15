'use client';

import { useSyncExternalStore } from 'react';
import { BREAKPOINT_LG, MEDIA_QUERY } from '@/lib/shared/breakpoints';

/**
 * @param {string} query
 * @param {boolean} serverSnapshot
 */
function useMediaQuery(query, serverSnapshot = true) {
  return useSyncExternalStore(
    (onStoreChange) => {
      const mq = window.matchMedia(query);
      mq.addEventListener('change', onStoreChange);
      return () => mq.removeEventListener('change', onStoreChange);
    },
    () => window.matchMedia(query).matches,
    () => serverSnapshot,
  );
}

/** Mobile layout: phone + iPad (< 1024px) */
export function useIsMobile() {
  return useMediaQuery(MEDIA_QUERY.mobileLayout, true);
}

/** iPad 768–1023 — vẫn dùng mobile layout, hook chỉ để detect thiết bị */
export function useIsTablet() {
  return useMediaQuery(MEDIA_QUERY.ipad, false);
}

/** Desktop layout (≥ 1024px) */
export function useIsDesktop() {
  return useMediaQuery(MEDIA_QUERY.desktop, false);
}

/** Alias desktop */
export function useIsNotMobile() {
  return useMediaQuery(MEDIA_QUERY.desktop, false);
}

export { BREAKPOINT_LG };
