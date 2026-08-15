/**
 * Discount / voucher API — storefront.
 *
 * Public:
 *   GET  /discount/public?shopId= — voucher đang kích hoạt (giỏ hàng)
 *   POST /discount/amout — tính tiền giảm mã voucher đơn hàng
 */

import { cacheLife, cacheTag } from 'next/cache';
import { apiGetPublic, apiPostPublic } from '@/lib/api/client';
import { normalizeListResponse, unwrapDetailResponse } from '@/lib/shared/response';
import { mapPublicVoucherForCart } from '@/lib/mappers/voucher';

/**
 * Phiếu voucher đang kích hoạt — hiển thị trên giỏ hàng.
 *
 * @param {string} shopId
 * @param {{ limit?: number }} [params]
 */
export async function getPublicActiveVouchers(shopId, params = {}) {
  'use cache';
  cacheLife('hours');
  cacheTag('discounts');
  cacheTag(`discounts:public:${shopId}`);

  const qs = new URLSearchParams({
    shopId,
    limit: String(params.limit ?? 20),
  });

  const raw = await apiGetPublic(`/discount/public?${qs}`, {
    revalidate: 3600,
    tags: ['discounts', `discounts:public:${shopId}`],
  });

  const { items } = normalizeListResponse(raw);
  return items.map(mapPublicVoucherForCart);
}

/**
 * Thẩm định mã voucher đơn hàng (nhập tay ở giỏ / checkout).
 *
 * @param {{
 *   code: string;
 *   shopId: string;
 *   userId?: string;
 *   products: Array<{
 *     productId: string;
 *     sku_id: string;
 *     price: number;
 *     quantity: number;
 *   }>;
 * }} payload
 * @returns {Promise<{ totalOrder: number, discount: number, total: number }>}
 */
export async function previewOrderDiscount(payload) {
  const raw = await apiPostPublic('/discount/amout', {
    code: payload.code.trim().toUpperCase(),
    shopId: payload.shopId,
    userId: payload.userId,
    products: payload.products,
  });

  const meta = unwrapDetailResponse(raw) ?? raw?.metadata ?? raw;
  return {
    totalOrder: Number(meta?.totalOrder ?? 0),
    discount: Number(meta?.discount ?? 0),
    total: Number(meta?.total ?? 0),
  };
}
