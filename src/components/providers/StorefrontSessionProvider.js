'use client';

import { useLayoutEffect, useRef } from 'react';
import { navigateSessionClear } from '@/lib/auth/navigateSessionClear';
import { isProtectedAuthPath } from '@/lib/shared/authQuery';
import { useSessionStore } from '@/stores/useSessionStore';

/**
 * Ghi session vào Zustand + dọn cookie stale/blocked qua GET (không redirect RSC).
 * Trang `/tai-khoan/*` do `requireUserSessionPage` redirect server — không gọi client navigate (tránh 2× session-clear).
 *
 * @param {{
 *   initialLoggedIn: boolean,
 *   sessionHygiene?: 'blocked' | 'pending' | 'stale' | null,
 * }} props
 */
export default function StorefrontSessionProvider({ initialLoggedIn, sessionHygiene = null }) {
  const hygieneStarted = useRef(false);

  useLayoutEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const reason = params.get('reason');
    const hygieneFromUrl =
      reason === 'blocked' || reason === 'pending' || reason === 'session';

    useSessionStore.setState({
      isLoggedIn: hygieneFromUrl ? false : initialLoggedIn,
      sessionResolved: true,
    });
  }, [initialLoggedIn]);

  useLayoutEffect(() => {
    if (!sessionHygiene || hygieneStarted.current) return;
    if (isProtectedAuthPath(window.location.pathname)) return;
    hygieneStarted.current = true;
    navigateSessionClear(
      sessionHygiene === 'blocked' ? 'blocked'
        : sessionHygiene === 'pending' ? 'pending' : 'session',
    );
  }, [sessionHygiene]);

  return null;
}
