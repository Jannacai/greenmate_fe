/**
 * Cấp lại accessToken từ refreshToken cookie (storefront user).
 * Single-flight — tránh gọi /refreshtoken song song (tipjs rotate + reuse → xóa keystore).
 */

import { cookies } from 'next/headers';
import { refreshUserTokens } from '@/lib/api/auth';
import { isRateLimitError } from '@/lib/auth/sessionInvalid';
import { isServerActionRequest } from '@/lib/auth/requestContext';
import {
  ACCESS_COOKIE_OPTIONS,
  REFRESH_COOKIE_OPTIONS,
  USER_CLIENT_ID_COOKIE,
  USER_REFRESH_COOKIE,
  USER_TOKEN_COOKIE,
} from '@/lib/auth/sessionCookies';

/** @type {Promise<boolean> | null} */
let refreshInFlight = null;

async function refreshAccessTokenOnce() {
  const cookieStore = await cookies();
  const refreshToken = cookieStore.get(USER_REFRESH_COOKIE)?.value;
  const clientId = cookieStore.get(USER_CLIENT_ID_COOKIE)?.value;

  if (!refreshToken || !clientId) return false;

  let tokens;
  try {
    tokens = await refreshUserTokens(refreshToken, clientId);
  } catch (err) {
    if (isRateLimitError(err)) throw err;
    return false;
  }

  if (!tokens?.accessToken) return false;

  cookieStore.set(USER_TOKEN_COOKIE, tokens.accessToken, ACCESS_COOKIE_OPTIONS);
  cookieStore.set(
    USER_REFRESH_COOKIE,
    tokens.refreshToken ?? refreshToken,
    REFRESH_COOKIE_OPTIONS,
  );

  return true;
}

/**
 * @returns {Promise<boolean>} true nếu refresh thành công và cookie đã cập nhật
 */
export async function refreshAccessToken() {
  if (!(await isServerActionRequest())) {
    return false;
  }

  if (refreshInFlight) {
    return refreshInFlight;
  }

  refreshInFlight = refreshAccessTokenOnce().finally(() => {
    refreshInFlight = null;
  });

  return refreshInFlight;
}
