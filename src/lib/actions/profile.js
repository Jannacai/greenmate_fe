'use server';

import { getMyProfile } from '@/lib/api/profile';
import {
  resolveUserSessionState,
  sessionKindToClearReason,
} from '@/lib/auth/resolveUserSessionState';

/**
 * Tên hiển thị hub tài khoản mobile (header auth).
 *
 * @returns {Promise<
 *   { name: string }
 *   | { error: string }
 *   | { sessionInvalid: 'blocked' | 'pending' | 'session' }
 * >}
 */
export async function getAccountHubGreetingAction() {
  const state = await resolveUserSessionState();

  if (state.kind === 'blocked' || state.kind === 'pending' || state.kind === 'stale') {
    return { sessionInvalid: sessionKindToClearReason(state.kind) };
  }

  if (state.kind !== 'authenticated') {
    return {
      error: 'Vui lòng đăng nhập để tiếp tục',
      authRequired: true,
    };
  }

  try {
    const profile = await getMyProfile();
    return { name: profile?.name?.trim() || 'bạn' };
  } catch {
    return { error: 'Không thể tải thông tin tài khoản' };
  }
}
