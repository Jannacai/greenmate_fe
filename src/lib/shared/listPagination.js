/** Kích thước trang mặc định — catalog storefront. */
export const DEFAULT_LIST_LIMIT = 20;

export const STOREFRONT_LIST_LIMIT = 12;

/**
 * @param {string | undefined} value
 * @param {number} [fallback]
 */
export function parseListLimit(value, fallback = DEFAULT_LIST_LIMIT) {
  const n = Number(value);
  if (!Number.isFinite(n) || n < 1) return fallback;
  return Math.min(Math.floor(n), 100);
}

/**
 * @param {string | undefined} value
 */
export function parseListPage(value) {
  const n = Number(value);
  if (!Number.isFinite(n) || n < 1) return 1;
  return Math.floor(n);
}
