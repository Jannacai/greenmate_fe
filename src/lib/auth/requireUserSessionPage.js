import { redirect } from 'next/navigation';
import { getSessionClearPath } from '@/lib/auth/accountAccess';
import { requireUserSession } from '@/lib/auth/requireUserSession';
import {
  isAuthRequiredError,
  isSessionInvalidError,
} from '@/lib/auth/sessionInvalid';
import { buildAuthRedirectPath } from '@/lib/shared/authQuery';

/**
 * Guard trang protected — session invalid → GET session-clear (Route Handler xóa cookie).
 * Next.js 16 cấm `cookies().set` trong Server Component render.
 *
 * @param {string} [fromPath]
 * @returns {Promise<{ accessToken: string, clientId: string }>}
 */
export async function requireUserSessionPage(fromPath = '/checkout') {
  try {
    return await requireUserSession(fromPath);
  } catch (error) {
    if (isSessionInvalidError(error)) {
      redirect(getSessionClearPath(error.reason, fromPath));
    }
    if (isAuthRequiredError(error)) {
      redirect(buildAuthRedirectPath({ mode: 'login', from: error.fromPath }));
    }
    throw error;
  }
}
