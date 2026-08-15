'use client';

import { Suspense, useEffect, useRef } from 'react';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import { buildPathWithoutAuthQuery } from '@/lib/auth/stripAuthSearchParams';
import { useAuthUiStore } from '@/stores/useAuthUiStore';
import { useSessionStore } from '@/stores/useSessionStore';

/** @param {string | null} reason */
function isSessionHygieneReason(reason) {
  return reason === 'blocked' || reason === 'pending' || reason === 'session';
}

function AuthUrlListenerInner() {
  const searchParams = useSearchParams();
  const pathname = usePathname();
  const router = useRouter();
  const openAuth = useAuthUiStore((s) => s.openAuth);
  const isLoggedIn = useSessionStore((s) => s.isLoggedIn);
  const consumedAuthQueryRef = useRef('');

  useEffect(() => {
    const auth = searchParams.get('auth');
    if (auth !== 'login' && auth !== 'signup') {
      consumedAuthQueryRef.current = '';
      return;
    }

    const reason = searchParams.get('reason');
    const sessionHygiene = isSessionHygieneReason(reason);

    if (sessionHygiene) {
      const { isLoggedIn: storeLoggedIn, sessionResolved } = useSessionStore.getState();
      if (sessionResolved && storeLoggedIn) {
        const cleanPath = buildPathWithoutAuthQuery(pathname, searchParams);
        const currentQs = searchParams.toString();
        const currentPath = currentQs ? `${pathname}?${currentQs}` : pathname;
        if (cleanPath !== currentPath) {
          router.replace(cleanPath, { scroll: false });
        }
        return;
      }
      useSessionStore.getState().clearSession();
    } else if (isLoggedIn && !searchParams.get('from')) {
      return;
    }

    const authQueryKey = `${pathname}?${searchParams.toString()}`;
    if (consumedAuthQueryRef.current === authQueryKey) return;
    consumedAuthQueryRef.current = authQueryKey;

    const from = searchParams.get('from');
    const message = searchParams.get('message') ?? undefined;

    openAuth({
      mode: auth,
      returnUrl: from?.startsWith('/') && !from.startsWith('//') ? from : '/',
      message,
    });

    const cleanPath = buildPathWithoutAuthQuery(pathname, searchParams);
    const currentQs = searchParams.toString();
    const currentPath = currentQs ? `${pathname}?${currentQs}` : pathname;
    if (cleanPath !== currentPath) {
      router.replace(cleanPath, { scroll: false });
    }
  }, [isLoggedIn, openAuth, pathname, router, searchParams]);

  return null;
}

/**
 * Đọc `?auth=login|signup` trên URL → mở modal, rồi xóa query (thay trang /login).
 */
export default function AuthUrlListener() {
  return (
    <Suspense fallback={null}>
      <AuthUrlListenerInner />
    </Suspense>
  );
}
