'use client';

import { clearCartUiSummary } from '@/lib/cart/cartOwnership';
import { isCartMutationActive } from '@/lib/cart/cartMutationGuard';
import { useAuthUiStore } from '@/stores/useAuthUiStore';
import { useSessionStore } from '@/stores/useSessionStore';

let sessionClearNavStarted = false;

if (typeof window !== 'undefined') {
  window.addEventListener('pageshow', () => {
    sessionClearNavStarted = false;
  });
}

/**
 * Dọn cookie phiên user — luôn GET (tránh POST redirect từ Server Action).
 *
 * @param {'blocked' | 'pending' | 'session'} [reason]
 * @param {string} [fromPath]
 */
export function navigateSessionClear(reason = 'session', fromPath) {
  if (typeof window === 'undefined') return;
  if (sessionClearNavStarted) return;

  const params = new URLSearchParams(window.location.search);
  if (params.get('auth') === 'login' && params.get('reason') === reason) {
    return;
  }

  sessionClearNavStarted = true;
  useSessionStore.getState().clearSession();
  clearCartUiSummary();
  useAuthUiStore.getState().closeAuth();
  useAuthUiStore.getState().closeAccountMenu();

  const qs = new URLSearchParams({ reason });
  const from =
    fromPath && fromPath.startsWith('/') && !fromPath.startsWith('//')
      ? fromPath
      : window.location.pathname.startsWith('/')
        && !window.location.pathname.startsWith('//')
        ? `${window.location.pathname}${window.location.search}`
        : '';
  if (from) qs.set('from', from);

  window.location.replace(`/api/auth/session-clear?${qs.toString()}`);
}

/**
 * @param {{ sessionInvalid?: string } | null | undefined} result
 * @returns {boolean} true nếu đã điều hướng session-clear
 */
export function handleActionSessionInvalid(result) {
  const reason = result?.sessionInvalid;
  if (!reason) return false;
  if (isCartMutationActive()) return false;
  navigateSessionClear(
    reason === 'blocked' || reason === 'pending' ? reason : 'session',
  );
  return true;
}

/**
 * @param {{ sessionInvalid?: string, authRequired?: boolean, from?: string } | null | undefined} result
 * @returns {boolean} true nếu đã xử lý (redirect hoặc mở modal)
 */
export function handleActionAuthRequired(result) {
  if (!result?.authRequired) return false;

  const from = result.from;
  const returnUrl =
    from && from.startsWith('/') && !from.startsWith('//')
      ? from
      : typeof window !== 'undefined'
        ? `${window.location.pathname}${window.location.search}`
        : '/';

  useSessionStore.getState().clearSession();
  useAuthUiStore.getState().closeAccountMenu();
  useAuthUiStore.getState().openAuth({
    mode: 'login',
    returnUrl,
  });
  return true;
}

/**
 * Session invalid → session-clear · chưa login → modal auth.
 *
 * @param {{ sessionInvalid?: string, authRequired?: boolean, from?: string } | null | undefined} result
 * @returns {boolean}
 */
export function handleActionAuthResponse(result) {
  if (result?.rateLimited) return false;
  if (handleActionSessionInvalid(result)) return true;
  return handleActionAuthRequired(result);
}
