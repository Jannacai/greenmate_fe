/**
 * Trạng thái phiên user — cookie + verify JWT tipjs (một lần / request qua cache).
 */

import { cache } from 'react';
import { getUserSessionFromCookies } from '@/lib/auth/clearSession';
import { verifyUserSession } from '@/lib/auth/verifyUserSession';

/**
 * @returns {Promise<
 *   | { kind: 'anonymous' }
 *   | { kind: 'stale' }
 *   | { kind: 'blocked' }
 *   | { kind: 'pending' }
 *   | { kind: 'authenticated', session: { accessToken: string, clientId: string } }
 * >}
 */
export const resolveUserSessionState = cache(resolveUserSessionStateInner);

/** Đọc lại phiên sau refresh — không dùng React cache (tránh stale sau rotate token). */
export async function resolveUserSessionStateFresh() {
  return resolveUserSessionStateInner();
}

async function resolveUserSessionStateInner() {
  const session = await getUserSessionFromCookies();

  if (!session?.accessToken || !session?.clientId) {
    return { kind: 'anonymous' };
  }

  const verification = await verifyUserSession(session.accessToken, session.clientId);
  if (!verification.valid) {
    if (verification.reason === 'blocked') return { kind: 'blocked' };
    if (verification.reason === 'pending') return { kind: 'pending' };
    return { kind: 'stale' };
  }

  return {
    kind: 'authenticated',
    session: {
      accessToken: session.accessToken,
      clientId: session.clientId,
    },
  };
}

/**
 * Map kind → reason query cho session-clear.
 *
 * @param {'stale' | 'blocked' | 'pending'} kind
 * @returns {'session' | 'blocked' | 'pending'}
 */
export function sessionKindToClearReason(kind) {
  if (kind === 'blocked') return 'blocked';
  if (kind === 'pending') return 'pending';
  return 'session';
}
