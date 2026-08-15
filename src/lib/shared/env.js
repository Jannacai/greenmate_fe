/**
 * Biến môi trường server — chỉ đọc từ `.env.local` (Next.js tự load).
 *
 * Cần có trong `.env.local`:
 *   NEXT_PUBLIC_API_URL=http://localhost:3055/api/v1
 *   NEXT_PUBLIC_SITE_URL=http://localhost:3000
 *   API_KEY=<key khớp tipjs>
 *
 * Production: API_KEY + NEXT_PUBLIC_API_URL bắt buộc — thiếu sẽ throw lúc khởi tạo.
 */

const DEV_DEFAULT_API_URL = 'http://localhost:3055/api/v1';

/** @type {{ apiUrl: string, apiKey: string, siteUrl: string, isProd: boolean } | null} */
let cached = null;

/** Build time (`next build`) — chưa cần throw thiếu API_KEY. */
function isProductionRuntime() {
  return (
    process.env.NODE_ENV === 'production'
    && process.env.NEXT_PHASE !== 'phase-production-build'
  );
}

/**
 * @returns {{ apiUrl: string, apiKey: string, siteUrl: string, isProd: boolean }}
 */
export function getServerEnv() {
  if (cached) return cached;

  const isProd = process.env.NODE_ENV === 'production';
  const apiUrl = process.env.NEXT_PUBLIC_API_URL?.trim() || DEV_DEFAULT_API_URL;
  const apiKey = process.env.API_KEY?.trim() ?? '';
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL?.trim() || 'http://localhost:3000';

  if (isProductionRuntime()) {
    if (!process.env.NEXT_PUBLIC_API_URL?.trim()) {
      throw new Error('Production: thiếu NEXT_PUBLIC_API_URL trong .env.local');
    }
    if (!apiKey) {
      throw new Error('Production: thiếu API_KEY trong .env.local');
    }
    if (!process.env.NEXT_PUBLIC_SITE_URL?.trim()) {
      throw new Error('Production: thiếu NEXT_PUBLIC_SITE_URL trong .env.local');
    }
    if (!process.env.REVALIDATE_SECRET?.trim()) {
      throw new Error('Production: thiếu REVALIDATE_SECRET trong .env.local');
    }
  } else if (!apiKey) {
    console.warn(
      '[greenmate_fe] Thiếu API_KEY trong .env.local — catalog/danh mục sẽ không tải được từ tipjs.',
    );
  }

  cached = { apiUrl, apiKey, siteUrl, isProd };
  return cached;
}
