import { getServerEnv } from '@/lib/shared/env';

/**
 * Dev / build: fallback mock khi chưa cấu hình API_KEY hoặc USE_MOCK_DATA=true.
 * Production runtime: luôn gọi API thật (API_KEY bắt buộc qua getServerEnv).
 */
export function shouldUseMockData() {
  const { apiKey, isProd } = getServerEnv();

  if (isProd && process.env.NEXT_PHASE === 'phase-production-build' && !apiKey) {
    return true;
  }
  if (isProd) return false;
  if (process.env.USE_MOCK_DATA === 'true') return true;
  if (!apiKey) return true;

  return false;
}

/** @returns {boolean} */
export function isApiConfigured() {
  const { apiKey } = getServerEnv();
  return Boolean(apiKey);
}
