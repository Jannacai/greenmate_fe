/**
 * Order API storefront — user đã đăng nhập.
 *
 * tipjs:
 *   GET /order/my
 *   GET /order/my/stats
 *   GET /order/my/:id
 */

import { apiGet } from '@/lib/api/client';
import {
  mapOrderForAccount,
  mapOrdersForAccount,
  ORDER_STATUS_FILTER_TABS,
} from '@/lib/orders/orderDisplay';
import { normalizeListResponse } from '@/lib/shared/response';
import { DEFAULT_LIST_LIMIT } from '@/lib/shared/listPagination';

const ORDER_STATUS_TAB_KEYS = ORDER_STATUS_FILTER_TABS.map((tab) => tab.key);

const EMPTY_ORDER_STATUS_COUNTS = Object.fromEntries(
  ORDER_STATUS_TAB_KEYS.map((key) => [key, 0]),
);

/**
 * @param {Record<string, string | number | undefined>} params
 */
function buildQuery(params) {
  const qs = new URLSearchParams();
  for (const [key, value] of Object.entries(params)) {
    if (value !== undefined && value !== null && value !== '') {
      qs.set(key, String(value));
    }
  }
  const serialized = qs.toString();
  return serialized ? `?${serialized}` : '';
}

/**
 * @param {{ page?: number, limit?: number, status?: string, sort?: string }} [params]
 */
export async function getMyOrders(params = {}) {
  const query = buildQuery({
    page: params.page ?? 1,
    limit: params.limit ?? 10,
    status: params.status,
    sort: params.sort ?? 'ctime',
  });

  const raw = await apiGet(`/order/my${query}`, { cache: 'no-store' });
  const { items, total, page, limit } = normalizeListResponse(raw);

  return {
    items: mapOrdersForAccount(items),
    total,
    page,
    limit,
    hasMore: page * limit < total,
  };
}

/** @param {string} orderId */
export async function getMyOrderById(orderId) {
  const raw = await apiGet(`/order/my/${orderId}`, { cache: 'no-store' });
  const detail = raw?.metadata ?? raw;
  return mapOrderForAccount(detail);
}

/**
 * Parse counts từ response stats tipjs.
 *
 * @param {any} raw
 * @returns {typeof EMPTY_ORDER_STATUS_COUNTS}
 */
function parseOrderStatusCounts(raw) {
  const outer = raw?.metadata ?? raw ?? {};
  const meta = outer?.data ?? outer;

  return Object.fromEntries(
    ORDER_STATUS_TAB_KEYS.map((key) => [key, Number(meta[key] ?? 0) || 0]),
  );
}

/**
 * Fallback — đếm qua total của GET /order/my?status= (khi /my/stats chưa sẵn sàng).
 *
 * @returns {Promise<typeof EMPTY_ORDER_STATUS_COUNTS>}
 */
async function getMyOrderStatsFromListTotals() {
  const pairs = await Promise.all(
    ORDER_STATUS_TAB_KEYS.map(async (status) => {
      const { total } = await getMyOrders({ page: 1, limit: 1, status });
      return [status, total];
    }),
  );

  return Object.fromEntries(pairs);
}

/**
 * Số đơn theo trạng thái — tab lọc lịch sử đơn.
 *
 * @returns {Promise<typeof EMPTY_ORDER_STATUS_COUNTS>}
 */
export async function getMyOrderStats() {
  try {
    const raw = await apiGet('/order/my/stats', { cache: 'no-store' });
    return parseOrderStatusCounts(raw);
  } catch {
    return getMyOrderStatsFromListTotals();
  }
}

export { EMPTY_ORDER_STATUS_COUNTS };
