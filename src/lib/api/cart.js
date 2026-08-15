/**
 * Cart API — user-specific, không cache.
 *
 * tipjs:
 *   GET  /cart
 *   POST /cart/create
 *   POST /cart/update
 *   DELETE /cart/delete/:productId
 */

import { apiDelete, apiGet, apiPost } from '@/lib/api/client';
import { unwrapDetailResponse } from '@/lib/shared/response';

/**
 * Lấy giỏ hàng user hiện tại.
 * @returns {Promise<any>}
 */
export async function getUserCart() {
  const raw = await apiGet('/cart', { cache: 'no-store' });
  return unwrapDetailResponse(raw) ?? raw?.metadata ?? [];
}

/**
 * Thêm / tăng số lượng SKU trong giỏ.
 *
 * @param {{
 *   productId: string,
 *   sku_id: string,
 *   shopId: string,
 *   quantity: number,
 * }} payload
 */
export async function addToCart(payload) {
  const raw = await apiPost('/cart/create', {
    product: payload,
  });
  return unwrapDetailResponse(raw);
}

/**
 * Cập nhật số lượng dòng giỏ.
 *
 * @param {{ productId: string, sku_id: string, quantity: number }} payload
 */
export async function updateCartItem(payload) {
  const raw = await apiPost('/cart/update', {
    shopId: payload.shopId,
    product: {
      productId: payload.productId,
      sku_id: payload.sku_id,
      quantity: payload.quantity,
      old_quantity: payload.old_quantity,
    },
  });
  return unwrapDetailResponse(raw);
}

/**
 * Xóa một dòng khỏi giỏ theo SKU.
 * @param {string} skuId
 */
export async function removeCartItemBySku(skuId) {
  const raw = await apiDelete(`/cart/delete/${skuId}`);
  return unwrapDetailResponse(raw);
}

/**
 * @deprecated Dùng removeCartItemBySku — tipjs xóa theo skuId, không phải productId.
 * @param {string} skuId
 */
export async function removeCartItem(skuId) {
  return removeCartItemBySku(skuId);
}
