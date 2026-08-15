/**
 * Checkout API — authenticated + guest.
 *
 * tipjs:
 *   POST /checkout/review | /checkout/order (auth)
 *   POST /checkout/guest/review | /checkout/guest/order (public + x-api-key)
 */

import { apiPost, apiPostPublic } from '@/lib/api/client';
import { unwrapDetailResponse } from '@/lib/shared/response';

/**
 * @param {{
 *   cartId: string;
 *   shop_order_ids: Array<{
 *     shopId: string;
 *     shopDiscounts?: Array<{ shopId?: string; discountId?: string; code: string }>;
 *     item_products: Array<{
 *       productId: string;
 *       sku_id: string;
 *       quantity: number;
 *       price: number;
 *     }>;
 *   }>;
 *   userAdress?: object;
 * }} payload
 */
export async function reviewCheckout(payload) {
  const raw = await apiPost('/checkout/review', payload);
  return unwrapDetailResponse(raw) ?? raw?.metadata ?? raw;
}

/**
 * @param {{
 *   cartId: string;
 *   shop_order_ids: Array<{
 *     shopId: string;
 *     shopDiscounts?: Array<{ shopId?: string; discountId?: string; code: string }>;
 *     item_products: Array<{
 *       productId: string;
 *       sku_id: string;
 *       quantity: number;
 *       price: number;
 *     }>;
 *   }>;
 *   userAdress: object;
 *   userPayment: object;
 * }} payload
 */
export async function placeCheckoutOrder(payload) {
  const raw = await apiPost('/checkout/order', payload);
  return unwrapDetailResponse(raw) ?? raw?.metadata ?? raw;
}

/**
 * @param {{
 *   contact: { fullName: string; email: string; phone: string };
 *   shop_order_ids: Array<{
 *     shopId: string;
 *     shopDiscounts?: Array<{ shopId?: string; code: string }>;
 *     item_products: Array<{
 *       productId: string;
 *       sku_id: string;
 *       quantity: number;
 *       price: number;
 *     }>;
 *   }>;
 *   userAdress?: object;
 * }} payload
 */
export async function guestReviewCheckout(payload) {
  const raw = await apiPostPublic('/checkout/guest/review', payload);
  return unwrapDetailResponse(raw) ?? raw?.metadata ?? raw;
}

/**
 * @param {{
 *   contact: { fullName: string; email: string; phone: string };
 *   shop_order_ids: Array<{
 *     shopId: string;
 *     shopDiscounts?: Array<{ shopId?: string; code: string }>;
 *     item_products: Array<{
 *       productId: string;
 *       sku_id: string;
 *       quantity: number;
 *       price: number;
 *     }>;
 *   }>;
 *   userAdress: object;
 *   userPayment: object;
 * }} payload
 */
export async function guestPlaceCheckoutOrder(payload) {
  const raw = await apiPostPublic('/checkout/guest/order', payload);
  return unwrapDetailResponse(raw) ?? raw?.metadata ?? raw;
}

/**
 * Kiểm tra tồn kho nguyên liệu — public, không cần login/contact.
 *
 * @param {{
 *   shop_order_ids: Array<{
 *     shopId?: string;
 *     item_products: Array<{
 *       productId: string;
 *       sku_id: string;
 *       quantity: number;
 *     }>;
 *   }>;
 * }} payload
 */
export async function reviewCartAvailability(payload) {
  const raw = await apiPostPublic('/checkout/availability', payload);
  return unwrapDetailResponse(raw) ?? raw?.metadata ?? raw;
}
