import { stripAuthSearchParams } from '@/lib/auth/stripAuthSearchParams';

/** Route cần đăng nhập — đồng bộ src/proxy.js */
export const AUTH_PROTECTED_PREFIXES = ['/tai-khoan'];

/**
 * @param {string | null | undefined} pathname
 * @returns {boolean}
 */
export function isProtectedAuthPath(pathname) {
  if (!pathname || !pathname.startsWith('/') || pathname.startsWith('//')) {
    return false;
  }

  return AUTH_PROTECTED_PREFIXES.some(
    (prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`),
  );
}

/**
 * Trang hiển thị modal auth — ưu tiên trang public, tránh redirect về trang chủ.
 *
 * @param {{ pathname?: string, from?: string }} [options]
 * @returns {string}
 */
export function resolveAuthModalPathname({ pathname, from } = {}) {
  if (pathname && !isProtectedAuthPath(pathname)) {
    if (pathname === '/checkout') return '/cart';
    return pathname;
  }
  if (from && !isProtectedAuthPath(from)) {
    if (from === '/checkout' || from.startsWith('/checkout/')) return '/cart';
    return from;
  }
  return '/';
}

/**
 * Path nội bộ (pathname + search, không gồm query auth) — returnUrl sau login.
 *
 * @param {URL} refererUrl
 * @returns {string}
 */
export function buildAuthReturnPathFromReferer(refererUrl) {
  const params = new URLSearchParams(refererUrl.search);
  stripAuthSearchParams(params);
  const qs = params.toString();
  let path = qs ? `${refererUrl.pathname}?${qs}` : refererUrl.pathname;
  if (path === '/checkout' || path.startsWith('/checkout?')) {
    path = path.replace(/^\/checkout/, '/cart');
  }
  return path;
}

/**
 * Query mở modal auth — thay redirect /login (không còn trang login).
 *
 * @param {{
 *   mode?: 'login' | 'signup',
 *   from?: string,
 *   message?: string,
 *   reason?: string,
 *   pathname?: string,
 *   refererSearch?: URLSearchParams,
 * }} [options]
 * @returns {string} path nội bộ, VD `/checkout?auth=login&from=%2Fcheckout`
 */
export function buildAuthRedirectPath({
  mode = 'login',
  from,
  message,
  reason,
  pathname,
  refererSearch,
} = {}) {
  const targetPath = resolveAuthModalPathname({ pathname, from });
  const params = new URLSearchParams(refererSearch?.toString() ?? '');
  stripAuthSearchParams(params);
  params.set('auth', mode === 'signup' ? 'signup' : 'login');
  if (from) params.set('from', from);
  if (message) params.set('message', message);
  if (reason) params.set('reason', reason);
  const qs = params.toString();
  return qs ? `${targetPath}?${qs}` : targetPath;
}

/**
 * @param {string} baseUrl
 * @param {Parameters<typeof buildAuthRedirectPath>[0]} options
 * @returns {URL}
 */
export function buildAuthRedirectUrl(baseUrl, options) {
  return new URL(buildAuthRedirectPath(options), baseUrl);
}
