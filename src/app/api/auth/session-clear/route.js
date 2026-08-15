import { NextResponse } from 'next/server';
import { clearSessionOnResponse } from '@/lib/auth/clearSession';
import { getLoginReasonMessage } from '@/lib/auth/accountAccess';
import {
  buildAuthRedirectUrl,
  buildAuthReturnPathFromReferer,
  isProtectedAuthPath,
} from '@/lib/shared/authQuery';

const ALLOWED_REASONS = new Set(['blocked', 'pending', 'session']);

/**
 * @param {import('next/server').NextRequest} request
 * @returns {import('next/server').NextResponse}
 */
function buildSessionClearResponse(request) {
  const rawReason = request.nextUrl.searchParams.get('reason') ?? 'session';
  const reason = ALLOWED_REASONS.has(rawReason) ? rawReason : 'session';

  const message = getLoginReasonMessage(reason);
  const requestUrl = new URL(request.url);
  const referer = request.headers.get('referer');
  let redirectBase = request.url;
  /** @type {string | undefined} */
  let redirectPathname;
  /** @type {URLSearchParams | undefined} */
  let refererSearch;
  /** @type {string | undefined} */
  let fromPath;

  if (referer) {
    try {
      const refererUrl = new URL(referer);
      if (
        refererUrl.origin === requestUrl.origin
        && !isProtectedAuthPath(refererUrl.pathname)
      ) {
        redirectBase = refererUrl.href;
        redirectPathname = refererUrl.pathname;
        refererSearch = refererUrl.searchParams;
        fromPath = buildAuthReturnPathFromReferer(refererUrl);
      }
    } catch {
      // ignore invalid referer
    }
  }

  const fromQuery = request.nextUrl.searchParams.get('from');
  if (
    fromQuery
    && fromQuery.startsWith('/')
    && !fromQuery.startsWith('//')
    && !fromPath
  ) {
    fromPath = fromQuery;
  }

  const redirectUrl = buildAuthRedirectUrl(redirectBase, {
    mode: 'login',
    reason,
    message: message ?? undefined,
    pathname: redirectPathname,
    from: fromPath,
    refererSearch,
  });

  // POST (từ Server Action redirect) → 303 để browser GET trang đích, không POST lại /
  const status = request.method === 'POST' ? 303 : 302;
  const response = NextResponse.redirect(redirectUrl, status);
  return clearSessionOnResponse(response);
}

/**
 * GET /api/auth/session-clear?reason=session
 * Xóa cookie user rồi mở modal auth trên trang hiện tại (referer) khi có thể.
 */
export async function GET(request) {
  return buildSessionClearResponse(request);
}

/**
 * POST — Server Action `redirect()` giữ method POST khi follow redirect.
 * Bắt buộc có handler này để tránh 405 + unhandledRejection trên client.
 */
export async function POST(request) {
  return buildSessionClearResponse(request);
}
