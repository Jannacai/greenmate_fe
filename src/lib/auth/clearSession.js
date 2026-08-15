/**
 * Cookie phiên user storefront — xóa qua Server Action hoặc Route Handler.
 */

import { cookies } from 'next/headers';
import { cache } from 'react';
import {
  USER_CLIENT_ID_COOKIE,
  USER_REFRESH_COOKIE,
  USER_TOKEN_COOKIE,
} from '@/lib/auth/sessionCookies';

export const USER_SESSION_COOKIE_NAMES = [
  USER_TOKEN_COOKIE,
  USER_REFRESH_COOKIE,
  USER_CLIENT_ID_COOKIE,
];

/**
 * Phải match đúng flags lúc set — secure+sameSite+path phải giống nhau
 * để browser nhận ra là cùng 1 cookie và xóa được.
 */
export const COOKIE_DELETE = {
  path: '/',
  maxAge: 0,
  httpOnly: true,
  secure: process.env.NODE_ENV === 'production',
  sameSite: 'lax',
};

/** @param {import('next/server').NextResponse} response */
export function clearSessionOnResponse(response) {
  for (const name of USER_SESSION_COOKIE_NAMES) {
    response.cookies.set(name, '', COOKIE_DELETE);
  }
  return response;
}

/** Chỉ dùng trong Server Action (logoutClientAction…) */
export async function clearUserSessionCookies() {
  const cookieStore = await cookies();
  for (const name of USER_SESSION_COOKIE_NAMES) {
    cookieStore.set(name, '', COOKIE_DELETE);
  }
}

/**
 * @returns {Promise<{ accessToken?: string, clientId?: string } | null>}
 */
export const getUserSessionFromCookies = cache(async () => {
  const cookieStore = await cookies();
  const accessToken = cookieStore.get(USER_TOKEN_COOKIE)?.value;
  const clientId = cookieStore.get(USER_CLIENT_ID_COOKIE)?.value;

  if (!accessToken || !clientId) return null;
  return { accessToken, clientId };
});
