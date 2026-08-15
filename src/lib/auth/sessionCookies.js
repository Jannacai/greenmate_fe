/**
 * Cookie phiên user storefront — TTL khớp JWT tipjs (access 2 ngày, refresh 7 ngày).
 */

/** Khớp accessToken JWT: expiresIn '2 day' */
export const ACCESS_COOKIE_MAX_AGE = 60 * 60 * 24 * 2;

/** Khớp refreshToken JWT: expiresIn '7 day' */
export const REFRESH_COOKIE_MAX_AGE = 60 * 60 * 24 * 7;

export const USER_TOKEN_COOKIE = 'user_token';
export const USER_REFRESH_COOKIE = 'user_refresh';
export const USER_CLIENT_ID_COOKIE = 'user_client_id';

/**
 * @param {number} maxAge
 * @param {{ httpOnly?: boolean }} [opts]
 */
export function buildSessionCookieOptions(maxAge, opts = {}) {
  return {
    httpOnly: opts.httpOnly !== false,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    path: '/',
    maxAge,
  };
}

export const ACCESS_COOKIE_OPTIONS = buildSessionCookieOptions(ACCESS_COOKIE_MAX_AGE);
export const REFRESH_COOKIE_OPTIONS = buildSessionCookieOptions(REFRESH_COOKIE_MAX_AGE);
export const CLIENT_ID_COOKIE_OPTIONS = buildSessionCookieOptions(REFRESH_COOKIE_MAX_AGE);
