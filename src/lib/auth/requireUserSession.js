import {
  AuthRequiredError,
  isRateLimitError,
  RateLimitError,
  SessionInvalidError,
} from '@/lib/auth/sessionInvalid';
import {
  resolveUserSessionState,
  resolveUserSessionStateFresh,
  sessionKindToClearReason,
} from '@/lib/auth/resolveUserSessionState';
import { refreshAccessToken } from '@/lib/auth/refreshAccessToken';

/**
 * Bắt buộc user đã đăng nhập — **không redirect** (dùng trong Server Action).
 * Page GET → dùng `requireUserSessionPage`.
 *
 * @param {string} [fromPath]
 * @returns {Promise<{ accessToken: string, clientId: string }>}
 */
export async function requireUserSession(fromPath = '/checkout') {
  let state = await resolveUserSessionState();

  if (state.kind === 'stale') {
    try {
      if (await refreshAccessToken()) {
        state = await resolveUserSessionStateFresh();
      }
    } catch (err) {
      if (isRateLimitError(err)) {
        throw err;
      }
    }
  }

  if (state.kind === 'blocked' || state.kind === 'pending' || state.kind === 'stale') {
    throw new SessionInvalidError(sessionKindToClearReason(state.kind));
  }

  if (state.kind !== 'authenticated') {
    throw new AuthRequiredError(fromPath);
  }

  return state.session;
}

/**
 * @returns {Promise<boolean>}
 */
export async function hasUserSession() {
  let state = await resolveUserSessionState();

  if (state.kind === 'stale') {
    if (await refreshAccessToken()) {
      state = await resolveUserSessionStateFresh();
    }
  }

  return state.kind === 'authenticated';
}
