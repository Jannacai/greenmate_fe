/**
 * Phiên user không hợp lệ — Server Action throw; RSC redirect session-clear.
 */

import { redirect } from 'next/navigation';
import { getSessionClearPath } from '@/lib/auth/accountAccess';
import { isServerActionRequest } from '@/lib/auth/requestContext';

export class SessionInvalidError extends Error {
  /**
   * @param {'blocked' | 'pending' | 'session'} reason
   */
  constructor(reason = 'session') {
    super('SESSION_INVALID');
    this.name = 'SessionInvalidError';
    this.reason = reason;
  }
}

/** API rate limit (429) — không phải phiên hết hạn. */
export class RateLimitError extends Error {
  /**
   * @param {string} [message]
   */
  constructor(message = 'Quá nhiều request. Vui lòng thử lại sau ít phút.') {
    super(message);
    this.name = 'RateLimitError';
  }
}

export class AuthRequiredError extends Error {
  /**
   * @param {string} [fromPath]
   */
  constructor(fromPath = '/checkout') {
    super('AUTH_REQUIRED');
    this.name = 'AuthRequiredError';
    this.fromPath = fromPath;
  }
}

/**
 * @param {unknown} error
 * @returns {error is SessionInvalidError}
 */
export function isSessionInvalidError(error) {
  return error instanceof SessionInvalidError
    || (typeof error === 'object' && error !== null && error.name === 'SessionInvalidError');
}

/**
 * @param {unknown} error
 * @returns {error is AuthRequiredError}
 */
export function isAuthRequiredError(error) {
  return error instanceof AuthRequiredError
    || (typeof error === 'object' && error !== null && error.name === 'AuthRequiredError');
}

/**
 * @param {unknown} error
 * @returns {error is RateLimitError}
 */
export function isRateLimitError(error) {
  return error instanceof RateLimitError
    || (typeof error === 'object' && error !== null && error.name === 'RateLimitError');
}

/**
 * @param {unknown} error
 */
export function rethrowNextRedirect(error) {
  if (typeof error?.digest === 'string' && error.digest.startsWith('NEXT_REDIRECT')) {
    throw error;
  }
}

/**
 * API 401/403 phiên — Action: throw để client xử lý; RSC: redirect Route Handler xóa cookie.
 *
 * @param {'blocked' | 'pending' | 'session'} reason
 * @param {string} [fromPath]
 * @returns {Promise<never>}
 */
export async function handleApiAuthFailure(reason = 'session', fromPath) {
  if (await isServerActionRequest()) {
    throw new SessionInvalidError(reason);
  }
  redirect(getSessionClearPath(reason, fromPath));
}

/**
 * @param {'blocked' | 'pending' | 'session'} reason
 * @returns {never}
 */
export function throwSessionInvalid(reason = 'session') {
  throw new SessionInvalidError(reason);
}

/**
 * @deprecated Chỉ throw — không xóa cookie (dùng handleApiAuthFailure trong api client).
 * @param {'blocked' | 'pending' | 'session'} reason
 */
export async function invalidateUserSession(reason = 'session') {
  throw new SessionInvalidError(reason);
}

/**
 * Map lỗi auth action → payload client (không throw redirect).
 *
 * @param {unknown} error
 * @param {string} [fallbackMessage]
 */
export function mapActionAuthError(error, fallbackMessage = 'Phiên đăng nhập không hợp lệ') {
  rethrowNextRedirect(error);

  if (isRateLimitError(error)) {
    return { error: error.message, rateLimited: true };
  }

  if (isSessionInvalidError(error)) {
    return { error: fallbackMessage, sessionInvalid: error.reason };
  }

  if (isAuthRequiredError(error)) {
    return {
      error: 'Vui lòng đăng nhập để tiếp tục',
      authRequired: true,
      from: error.fromPath,
    };
  }

  return null;
}
