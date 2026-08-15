/**
 * Cart state ownership — nguồn sự thật (§V / §XIV .cursorrules).
 *
 * | Phiên        | Nguồn list / badge thật      | Zustand                          |
 * |--------------|------------------------------|----------------------------------|
 * | Guest        | localStorage (`guestCart`)   | Mirror tạm sau sync / add        |
 * | User login   | tipjs GET /cart              | Mirror tạm sau sync / mutation   |
 * | Soft Nav     | Không giữ list cũ khi đổi auth | Login/logout phải clear summary |
 *
 * Bất biến:
 * - Không heuristic “list dài hơn thắng”.
 * - Login/logout/place-order: clear UI rồi sync đúng nguồn phiên mới.
 * - Zustand không thay server cart / guest LS.
 */

import { useCartUiStore } from '@/stores/useCartUiStore';

/** Xóa mirror giỏ trên Zustand (badge + mini-cart). */
export function clearCartUiSummary() {
  useCartUiStore.getState().setCartSummary({
    items: [],
    subtotal: 0,
    lineCount: 0,
    totalQuantity: 0,
  });
}

/**
 * @param {{
 *   items?: import('@/lib/mappers/cart').CartMiniItem[],
 *   subtotal?: number,
 *   lineCount?: number,
 *   totalQuantity?: number,
 * }} summary
 */
export function writeCartUiSummary(summary) {
  const items = summary.items ?? [];
  useCartUiStore.getState().setCartSummary({
    items,
    subtotal: summary.subtotal ?? items.reduce((sum, row) => sum + row.price * row.quantity, 0),
    lineCount: summary.lineCount ?? items.length,
    totalQuantity: summary.totalQuantity
      ?? items.reduce((sum, row) => sum + row.quantity, 0),
  });
}
