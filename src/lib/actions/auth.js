'use server';

import { cookies } from 'next/headers';
import { z } from 'zod';
import { mergeGuestCartLines } from '@/lib/actions/cart';
import { loginUser, signupUser } from '@/lib/api/auth';
import { apiPost } from '@/lib/api/client';
import { getAccountAccessDeniedReason } from '@/lib/auth/accountAccess';
import { clearUserSessionCookies } from '@/lib/auth/clearSession';
import {
  ACCESS_COOKIE_OPTIONS,
  CLIENT_ID_COOKIE_OPTIONS,
  REFRESH_COOKIE_OPTIONS,
  USER_CLIENT_ID_COOKIE,
  USER_REFRESH_COOKIE,
  USER_TOKEN_COOKIE,
} from '@/lib/auth/sessionCookies';
import { toSafeUserMessage } from '@/lib/shared/actionError';

const loginSchema = z.object({
  identifier: z.string().min(1, 'Vui lòng nhập email hoặc số điện thoại'),
  password: z.string().min(6, 'Mật khẩu tối thiểu 6 ký tự'),
});

const signupSchema = z.object({
  name: z.string().trim().min(1, 'Họ và tên không được để trống'),
  phone: z.string().regex(/^0\d{9,10}$/, 'Số điện thoại không hợp lệ'),
  email: z.string().email('Email không hợp lệ'),
  password: z.string().min(6, 'Mật khẩu tối thiểu 6 ký tự'),
  agreePrivacy: z
    .string()
    .optional()
    .transform((value) => value === 'on' || value === 'true'),
});

/**
 * @param {string} identifier
 * @returns {{ email?: string, phone?: string }}
 */
function parseLoginIdentifier(identifier) {
  const value = identifier.trim();
  if (value.includes('@')) {
    return { email: value.toLowerCase() };
  }
  return { phone: value.replace(/\s+/g, '') };
}

/**
 * @param {object} user
 * @param {{ accessToken: string, refreshToken: string }} tokens
 */
async function persistUserSession(user, tokens) {
  const cookieStore = await cookies();
  cookieStore.set(USER_TOKEN_COOKIE, tokens.accessToken, ACCESS_COOKIE_OPTIONS);
  cookieStore.set(USER_CLIENT_ID_COOKIE, user._id, CLIENT_ID_COOKIE_OPTIONS);
  cookieStore.set(USER_REFRESH_COOKIE, tokens.refreshToken, REFRESH_COOKIE_OPTIONS);
}

/**
 * @param {FormData} formData
 */
async function mergeGuestCartFromForm(formData) {
  const guestCartRaw = formData.get('guest_cart')?.toString();
  if (!guestCartRaw) return;

  try {
    const guestLines = JSON.parse(guestCartRaw);
    await mergeGuestCartLines(guestLines);
  } catch {
    // Bỏ qua JSON lỗi — không chặn auth
  }
}

/**
 * @param {FormData} formData
 * @returns {Promise<{ error?: string, fieldErrors?: Record<string, string[]> } | { success: true }>}
 */
async function handleLoginFormData(formData) {
  const parsed = loginSchema.safeParse({
    identifier: formData.get('identifier') ?? formData.get('email'),
    password: formData.get('password'),
  });

  if (!parsed.success) {
    return { fieldErrors: parsed.error.flatten().fieldErrors };
  }

  try {
    const credentials = parseLoginIdentifier(parsed.data.identifier);
    const { user, tokens } = await loginUser({
      ...credentials,
      password: parsed.data.password,
    });
    await persistUserSession(user, tokens);
    await mergeGuestCartFromForm(formData);
    return { success: true };
  } catch (err) {
    const message = toSafeUserMessage(err, 'Đăng nhập thất bại, vui lòng thử lại');
    if (getAccountAccessDeniedReason(message)) {
      await clearUserSessionCookies();
    }
    return { error: message };
  }
}

/**
 * @param {FormData} formData
 * @returns {Promise<{ error?: string, fieldErrors?: Record<string, string[]> } | { success: true }>}
 */
async function handleSignupFormData(formData) {
  const parsed = signupSchema.safeParse({
    name: formData.get('name'),
    phone: formData.get('phone'),
    email: formData.get('email'),
    password: formData.get('password'),
    agreePrivacy: formData.get('agreePrivacy'),
  });

  if (!parsed.success) {
    return { fieldErrors: parsed.error.flatten().fieldErrors };
  }

  if (!parsed.data.agreePrivacy) {
    return { error: 'Vui lòng đồng ý với chính sách bảo mật' };
  }

  try {
    const { user, tokens } = await signupUser(parsed.data);
    await persistUserSession(user, tokens);
    await mergeGuestCartFromForm(formData);
    return { success: true };
  } catch (err) {
    return { error: toSafeUserMessage(err, 'Đăng ký thất bại, vui lòng thử lại') };
  }
}

/**
 * Server Action: đăng nhập qua modal — không redirect.
 *
 * @param {object | null} prevState
 * @param {FormData} formData
 */
export async function loginModalAction(prevState, formData) {
  return handleLoginFormData(formData);
}

/**
 * Server Action: đăng ký qua modal — không redirect.
 *
 * @param {object | null} prevState
 * @param {FormData} formData
 */
export async function signupModalAction(prevState, formData) {
  return handleSignupFormData(formData);
}

/**
 * Server Action: đăng xuất — alias không redirect (client dùng useClientLogout).
 * @deprecated Dùng logoutClientAction + router.refresh từ client.
 */
export async function logoutAction() {
  return logoutClientAction();
}

/**
 * Server Action: đăng xuất từ client — không redirect (modal/header).
 */
export async function logoutClientAction() {
  try {
    await apiPost('/auth/user/logout', {});
  } catch {
    // Token hết hạn hoặc lỗi mạng — vẫn xóa cookie
  }

  await clearUserSessionCookies();
  return { success: true };
}
