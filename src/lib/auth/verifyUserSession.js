/**
 * Xác thực phiên user storefront qua API tipjs.
 */

import { verifyUserProfile } from '@/lib/api/auth';

/**
 * @param {string | undefined} token
 * @param {string | undefined} clientId
 * @returns {Promise<import('@/lib/api/auth').VerifyUserProfileResult>}
 */
export async function verifyUserSession(token, clientId) {
  if (!token || !clientId) {
    return { valid: false, reason: 'session' };
  }
  return verifyUserProfile(token, clientId);
}
