/**
 * Auth API storefront — login, logout, refresh, verify profile.
 * Mọi request tipjs auth đi qua module này (§IV).
 */

import { getAccountAccessDeniedReason } from '@/lib/auth/accountAccess';
import { RateLimitError } from '@/lib/auth/sessionInvalid';
import { getServerEnv } from '@/lib/shared/env';

/**
 * @typedef {{ valid: true } | { valid: false, reason: 'blocked' | 'pending' | 'session' }} VerifyUserProfileResult
 */

/**
 * @param {Response} res
 * @returns {Promise<object>}
 */
async function parseAuthResponse(res) {
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    if (res.status === 429) {
      throw new Error(data.message ?? 'Quá nhiều lần đăng nhập. Vui lòng thử lại sau.');
    }
    throw new Error(data.message ?? 'Đăng nhập thất bại');
  }
  return data;
}

/**
 * @param {object} data
 * @returns {{ user: object, tokens: { accessToken: string, refreshToken: string } }}
 */
function normalizeLoginPayload(data) {
  const inner = data.metadata?.data ?? data.metadata ?? data;
  const user = inner.user ?? {};
  const tokens = inner.tokens ?? {};

  const accessToken = tokens.accessToken ?? null;
  const refreshToken = tokens.refreshToken ?? '';

  if (!accessToken) {
    throw new Error('Không tìm thấy accessToken trong response.');
  }

  return {
    user: {
      _id: user._id ?? '',
      name: user.user_name ?? user.name ?? user.user_email ?? '',
      email: user.user_email ?? user.email ?? '',
    },
    tokens: { accessToken, refreshToken },
  };
}

/**
 * @returns {Record<string, string>}
 */
function buildApiKeyHeaders() {
  const { apiKey } = getServerEnv();
  return {
    'Content-Type': 'application/json',
    'x-api-key': apiKey,
  };
}

/**
 * @param {object} data
 * @returns {{ user: object, tokens: { accessToken: string, refreshToken: string } }}
 */
function normalizeSignupPayload(data) {
  const inner = data.metadata?.data ?? data.metadata ?? data;
  const payload = inner?.data ?? inner;
  const user = payload.user ?? {};
  const tokens = payload.token ?? payload.tokens ?? {};

  const accessToken = tokens.accessToken ?? null;
  const refreshToken = tokens.refreshToken ?? '';

  if (!accessToken) {
    throw new Error('Đăng ký thành công nhưng không nhận được phiên đăng nhập. Vui lòng đăng nhập.');
  }

  return {
    user: {
      _id: user._id ?? '',
      name: user.user_name ?? user.name ?? '',
      email: user.user_email ?? user.email ?? '',
      phone: user.user_phone ?? user.phone ?? '',
    },
    tokens: { accessToken, refreshToken },
  };
}

/**
 * POST /auth/user/login
 *
 * @param {{ email?: string, phone?: string, password: string }} credentials
 */
export async function loginUser({ email, password, phone }) {
  const { apiUrl } = getServerEnv();

  /** @type {Record<string, string>} */
  const body = { password };
  if (email?.trim()) {
    body.email = email.trim();
  } else if (phone?.trim()) {
    body.phone = phone.trim();
  }

  const res = await fetch(`${apiUrl}/auth/user/login`, {
    method: 'POST',
    headers: buildApiKeyHeaders(),
    body: JSON.stringify(body),
    cache: 'no-store',
  });

  const data = await parseAuthResponse(res);
  return normalizeLoginPayload(data);
}

/**
 * POST /auth/user/signup — tạo tài khoản khách hàng, trả token nếu thành công.
 *
 * @param {{ email: string, password: string, name: string, phone: string }} payload
 */
export async function signupUser({ email, password, name, phone }) {
  const { apiUrl } = getServerEnv();

  const res = await fetch(`${apiUrl}/auth/user/signup`, {
    method: 'POST',
    headers: buildApiKeyHeaders(),
    body: JSON.stringify({
      email: email.trim(),
      password,
      name: name.trim(),
      phone: phone.trim(),
    }),
    cache: 'no-store',
  });

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    if (res.status === 429) {
      throw new Error(data.message ?? 'Quá nhiều lần thử. Vui lòng thử lại sau.');
    }
    const raw = data.message ?? 'Đăng ký thất bại';
    if (raw.includes('already registered')) {
      throw new Error('Email đã được đăng ký');
    }
    if (raw.includes('điện thoại')) {
      throw new Error(raw);
    }
    throw new Error(typeof raw === 'string' ? raw : 'Đăng ký thất bại');
  }

  return normalizeSignupPayload(data);
}

/**
 * POST /auth/user/refreshtoken — header refreshtoken (lowercase).
 *
 * @param {string} refreshToken
 * @param {string} clientId
 * @returns {Promise<{ accessToken: string, refreshToken: string } | null>}
 */
export async function refreshUserTokens(refreshToken, clientId) {
  const { apiUrl } = getServerEnv();

  try {
    const res = await fetch(`${apiUrl}/auth/user/refreshtoken`, {
      method: 'POST',
      headers: {
        ...buildApiKeyHeaders(),
        refreshtoken: refreshToken,
        'x-client-id': clientId,
      },
      body: JSON.stringify({}),
      cache: 'no-store',
    });

    if (res.status === 429) {
      const body = await res.json().catch(() => ({}));
      throw new RateLimitError(body.message ?? 'Quá nhiều request. Vui lòng thử lại sau ít phút.');
    }

    if (!res.ok) return null;

    const data = await res.json();
    const inner = data.metadata?.data ?? data.metadata ?? data;
    const tokens = inner.tokens ?? inner;

    if (!tokens?.accessToken) return null;

    return {
      accessToken: tokens.accessToken,
      refreshToken: tokens.refreshToken ?? refreshToken,
    };
  } catch (err) {
    if (err?.name === 'RateLimitError') throw err;
    return null;
  }
}

/**
 * GET /auth/user/session — ping phiên (JWT + user status, không tải profile).
 *
 * @param {string} accessToken
 * @param {string} clientId
 * @returns {Promise<VerifyUserProfileResult>}
 */
export async function verifyUserProfile(accessToken, clientId) {
  const { apiUrl, apiKey } = getServerEnv();
  if (!apiKey) return { valid: false, reason: 'session' };

  try {
    const res = await fetch(`${apiUrl}/auth/user/session`, {
      method: 'GET',
      headers: {
        ...buildApiKeyHeaders(),
        authorization: accessToken,
        'x-client-id': clientId,
      },
      cache: 'no-store',
    });

    if (res.ok) return { valid: true };

    // 429 không coi là phiên hết hạn — tránh logout oan khi rate limit global.
    if (res.status === 429) {
      return { valid: true };
    }

    if (res.status === 403) {
      const body = await res.json().catch(() => ({}));
      const denied = getAccountAccessDeniedReason(body.message);
      if (denied) return { valid: false, reason: denied };
    }

    return { valid: false, reason: 'session' };
  } catch {
    return { valid: false, reason: 'session' };
  }
}
