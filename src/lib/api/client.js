/**
 * Base API client — mọi request tipjs đều đi qua đây.
 *
 * Hai luồng tách biệt:
 *   apiGetPublic  — catalog public (không đọc cookies) → dùng được trong 'use cache'
 *   apiGet/Post/… — user-specific (đọc cookies, auth headers) → KHÔNG dùng trong 'use cache'
 *
 * Chỉ gọi từ Server Components / Server Actions.
 */

import { cookies } from 'next/headers';
import { refreshAccessToken } from '@/lib/auth/refreshAccessToken';
import { getAccountAccessDeniedReason } from '@/lib/auth/accountAccess';
import { handleApiAuthFailure, isRateLimitError, RateLimitError } from '@/lib/auth/sessionInvalid';
import {
  USER_CLIENT_ID_COOKIE,
  USER_REFRESH_COOKIE,
  USER_TOKEN_COOKIE,
} from '@/lib/auth/sessionCookies';
import { getServerEnv } from '@/lib/shared/env';

function getApiConfig() {
  const { apiUrl, apiKey } = getServerEnv();
  return { apiUrl, apiKey };
}

/** Endpoint auth — không retry refresh khi 401 */
function isAuthEndpoint(endpoint) {
  return (
    endpoint.startsWith('/auth/user/login')
    || endpoint.startsWith('/auth/user/signup')
    || endpoint.startsWith('/auth/user/logout')
    || endpoint.startsWith('/auth/user/refreshtoken')
  );
}

async function handleAccountAccessDenied(status, message) {
  const reason = getAccountAccessDeniedReason(message);
  if (status !== 403 || !reason) return;
  await handleApiAuthFailure(reason);
}

function parseErrorBody(res) {
  return res.json().catch(() => ({}));
}

/* ─────────────────────────────────────────────────────────────
   PUBLIC FETCH — không đọc cookies, dùng được trong 'use cache'
───────────────────────────────────────────────────────────── */

/**
 * @param {string} endpoint
 * @param {{ revalidate?: number, tags?: string[], cache?: RequestCache }} [cacheOptions]
 * @returns {Promise<any>}
 */
async function apiFetchPublic(endpoint, cacheOptions = {}) {
  const { apiUrl, apiKey } = getApiConfig();
  const { cache, ...nextOptions } = cacheOptions;

  const res = await fetch(`${apiUrl}${endpoint}`, {
    method: 'GET',
    headers: {
      'Content-Type': 'application/json',
      'x-api-key': apiKey,
    },
    ...(cache ? { cache } : {}),
    next: Object.keys(nextOptions).length ? nextOptions : undefined,
  });

  if (!res.ok) {
    const body = await parseErrorBody(res);
    throw new Error(body.message ?? `API error ${res.status}: ${endpoint}`);
  }

  return res.json();
}

/**
 * GET public — catalog, banner (có x-api-key, KHÔNG cookie).
 * An toàn để gọi bên trong hàm có 'use cache'.
 *
 * @param {string} endpoint
 * @param {{ revalidate?: number, tags?: string[], cache?: RequestCache }} [cacheOptions]
 */
export function apiGetPublic(endpoint, cacheOptions = {}) {
  return apiFetchPublic(endpoint, cacheOptions);
}

/**
 * POST public — discount preview (chỉ x-api-key).
 * @param {string} endpoint
 * @param {object} body
 */
export function apiPostPublic(endpoint, body, cacheOptions = { cache: 'no-store' }) {
  const { apiUrl, apiKey } = getApiConfig();
  const { cache, ...nextOptions } = cacheOptions;

  return fetch(`${apiUrl}${endpoint}`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'x-api-key': apiKey,
    },
    body: JSON.stringify(body),
    ...(cache ? { cache } : {}),
    next: Object.keys(nextOptions).length ? nextOptions : undefined,
  }).then(async (res) => {
    if (!res.ok) {
      const errBody = await parseErrorBody(res);
      throw new Error(errBody.message ?? `API error ${res.status}: ${endpoint}`);
    }
    return res.json();
  });
}

/* ─────────────────────────────────────────────────────────────
   AUTHENTICATED FETCH — đọc cookies, KHÔNG dùng trong 'use cache'
───────────────────────────────────────────────────────────── */

/**
 * @param {string} endpoint
 * @param {RequestInit} [options]
 * @param {{ revalidate?: number, tags?: string[], cache?: RequestCache }} [cacheOptions]
 * @param {boolean} [retriedAfterRefresh]
 * @returns {Promise<any>}
 */
async function apiFetch(endpoint, options = {}, cacheOptions = {}, retriedAfterRefresh = false) {
  const cookieStore = await cookies();
  const accessToken = cookieStore.get(USER_TOKEN_COOKIE)?.value;
  const clientId = cookieStore.get(USER_CLIENT_ID_COOKIE)?.value;
  const refreshToken = cookieStore.get(USER_REFRESH_COOKIE)?.value;

  const { apiUrl, apiKey } = getApiConfig();
  const { cache, ...nextOptions } = cacheOptions;

  const headers = {
    'Content-Type': 'application/json',
    'x-api-key': apiKey,
    ...(accessToken && { authorization: accessToken }),
    ...(clientId && { 'x-client-id': clientId }),
    ...options.headers,
  };

  const res = await fetch(`${apiUrl}${endpoint}`, {
    ...options,
    headers,
    ...(cache ? { cache } : {}),
    next: Object.keys(nextOptions).length ? nextOptions : undefined,
  });

  if (res.status === 401) {
    const canRetry =
      !retriedAfterRefresh
      && Boolean(refreshToken)
      && !isAuthEndpoint(endpoint);

    if (canRetry) {
      try {
        const refreshed = await refreshAccessToken();
        if (refreshed) {
          return apiFetch(endpoint, options, cacheOptions, true);
        }
      } catch (refreshErr) {
        if (isRateLimitError(refreshErr)) {
          throw refreshErr;
        }
      }
    }

    if (accessToken || refreshToken) {
      await handleApiAuthFailure('session');
    }

    const body = await parseErrorBody(res);
    throw new Error(body.message ?? `API error 401: ${endpoint}`);
  }

  if (res.status === 403) {
    const body = await parseErrorBody(res);
    const message = body.message ?? '';
    await handleAccountAccessDenied(403, message);
    throw new Error(message || `API error 403: ${endpoint}`);
  }

  if (res.status === 429) {
    const body = await parseErrorBody(res);
    throw new RateLimitError(body.message ?? 'Quá nhiều request. Vui lòng thử lại sau ít phút.');
  }

  if (!res.ok) {
    const body = await parseErrorBody(res);
    throw new Error(body.message ?? `API error ${res.status}: ${endpoint}`);
  }

  return res.json();
}

/**
 * GET authenticated — user-specific data (cart, profile…).
 * KHÔNG dùng trong 'use cache'.
 * @param {string} endpoint
 * @param {{ cache?: RequestCache }} [cacheOptions]
 */
export function apiGet(endpoint, cacheOptions = { cache: 'no-store' }) {
  return apiFetch(endpoint, { method: 'GET' }, cacheOptions);
}

/**
 * POST — mutation (Server Action).
 * @param {string} endpoint
 * @param {object} body
 * @param {Record<string, string>} [extraHeaders]
 */
export function apiPost(endpoint, body, extraHeaders = {}) {
  return apiFetch(endpoint, {
    method: 'POST',
    body: JSON.stringify(body),
    headers: extraHeaders,
  }, { cache: 'no-store' });
}

/**
 * PATCH — mutation.
 * @param {string} endpoint
 * @param {object} body
 */
export function apiPatch(endpoint, body) {
  return apiFetch(endpoint, {
    method: 'PATCH',
    body: JSON.stringify(body),
  }, { cache: 'no-store' });
}

/**
 * DELETE — mutation.
 * @param {string} endpoint
 * @param {object} [body]
 */
export function apiDelete(endpoint, body) {
  return apiFetch(endpoint, {
    method: 'DELETE',
    ...(body !== undefined && { body: JSON.stringify(body) }),
  }, { cache: 'no-store' });
}
