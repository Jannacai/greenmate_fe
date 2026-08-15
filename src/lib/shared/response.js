import { DEFAULT_LIST_LIMIT } from '@/lib/shared/listPagination';

/**
 * Normalize list response tipjs — metadata có thể là mảng hoặc { data, total, page }.
 * @param {any} raw
 * @returns {{ items: any[], total: number, page: number, limit: number }}
 */
export function normalizeListResponse(raw) {
  const outer = raw?.metadata ?? raw;
  const inner = outer?.data ?? outer?.items ?? outer;

  if (Array.isArray(inner)) {
    return {
      items: inner,
      total: outer?.total ?? inner.length,
      page: outer?.page ?? 1,
      limit: outer?.limit ?? inner.length,
    };
  }

  return { items: [], total: 0, page: 1, limit: DEFAULT_LIST_LIMIT };
}

/**
 * Unwrap detail response tipjs.
 * @param {any} raw
 * @returns {any}
 */
export function unwrapDetailResponse(raw) {
  return raw?.metadata?.data ?? raw?.metadata ?? raw ?? null;
}
