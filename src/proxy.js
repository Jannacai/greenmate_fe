import { NextResponse } from 'next/server';
import { verifyUserSession } from '@/lib/auth/verifyUserSession';
import { getLoginReasonMessage } from '@/lib/auth/accountAccess';
import {
  buildAuthRedirectUrl,
  isProtectedAuthPath,
  resolveAuthModalPathname,
} from '@/lib/shared/authQuery';
import { safeInternalRedirectPath } from '@/lib/shared/sanitizeHref';
import {
  USER_CLIENT_ID_COOKIE,
  USER_TOKEN_COOKIE,
} from '@/lib/auth/sessionCookies';

/** Route cần đăng nhập — đồng bộ lib/shared/authQuery.js */
const PROTECTED_PREFIXES = ['/tai-khoan'];

/**
 * Base URL mở modal auth — ưu tiên trang trước đó (referer) thay vì luôn về trang chủ.
 *
 * @param {import('next/server').NextRequest} request
 * @param {string} [fromPath]
 * @returns {string}
 */
function resolveAuthRedirectBaseUrl(request, fromPath) {
  const requestUrl = new URL(request.url);
  const referer = request.headers.get('referer');

  if (referer) {
    try {
      const refererUrl = new URL(referer);
      if (
        refererUrl.origin === requestUrl.origin
        && !isProtectedAuthPath(refererUrl.pathname)
      ) {
        return refererUrl.href;
      }
    } catch {
      // ignore invalid referer
    }
  }

  const fallbackPath = resolveAuthModalPathname({ from: fromPath });
  return new URL(fallbackPath, request.url).href;
}

/**
 * Proxy (Next.js 16) — bảo vệ route commerce; chưa auth → mở modal qua `/?auth=login`.
 * `/tai-khoan`: chỉ check cookie có mặt — JWT verify tại `requireUserSessionPage` (1 ping/request).
 */
export async function proxy(request) {
  const { pathname } = request.nextUrl;

  const token = request.cookies.get(USER_TOKEN_COOKIE)?.value;
  const clientId = request.cookies.get(USER_CLIENT_ID_COOKIE)?.value;
  const isLegacyLogin = pathname === '/login' || pathname.startsWith('/login/');

  const needsAuth = PROTECTED_PREFIXES.some(
    (prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`),
  );

  // URL cũ /login → modal auth trên trang chủ
  if (isLegacyLogin) {
    if (token && clientId) {
      const verification = await verifyUserSession(token, clientId);
      if (verification.valid) {
        const from = request.nextUrl.searchParams.get('from');
        const dest = safeInternalRedirectPath(from, request.url);
        return NextResponse.redirect(new URL(dest, request.url));
      }
    }

    const reason = request.nextUrl.searchParams.get('reason');
    const message = request.nextUrl.searchParams.get('message')
      ?? (reason ? getLoginReasonMessage(reason) : null);

    return NextResponse.redirect(buildAuthRedirectUrl(
      resolveAuthRedirectBaseUrl(request, request.nextUrl.searchParams.get('from') ?? undefined),
      {
        mode: 'login',
        from: request.nextUrl.searchParams.get('from') ?? undefined,
        message: message ?? undefined,
        reason: reason ?? undefined,
      },
    ));
  }

  if (!needsAuth) {
    return NextResponse.next();
  }

  if (!token || !clientId) {
    return NextResponse.redirect(buildAuthRedirectUrl(
      resolveAuthRedirectBaseUrl(request, pathname),
      {
        mode: 'login',
        from: pathname,
      },
    ));
  }

  // JWT verify tại requireUserSessionPage — tránh 2 ping tipjs (proxy + RSC).
  const res = NextResponse.next();
  res.headers.set('x-pathname', pathname);
  res.headers.set('x-user-client-id', clientId);
  return res;
}

export const config = {
  matcher: [
    '/tai-khoan/:path*',
    '/login',
    '/login/:path*',
  ],
};
