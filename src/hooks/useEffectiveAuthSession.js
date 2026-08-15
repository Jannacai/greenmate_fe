'use client';

import { useSessionStore } from '@/stores/useSessionStore';

/**
 * Session header — ưu tiên cookie SSR (`initialLoggedIn`) trước khi Zustand resolve,
 * tránh chớp icon guest → avatar sau hydrate.
 *
 * @param {boolean} initialLoggedIn — đọc cookie trên server layout
 * @returns {{ isLoggedIn: boolean, sessionResolved: boolean }}
 */
export function useEffectiveAuthSession(initialLoggedIn) {
  const storeLoggedIn = useSessionStore((s) => s.isLoggedIn);
  const storeResolved = useSessionStore((s) => s.sessionResolved);

  if (storeResolved) {
    return { isLoggedIn: storeLoggedIn, sessionResolved: true };
  }

  return {
    isLoggedIn: initialLoggedIn,
    sessionResolved: true,
  };
}
