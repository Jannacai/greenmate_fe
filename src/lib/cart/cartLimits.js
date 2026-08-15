/** Số lượng tối đa mỗi dòng giỏ — khớp tipjs `cartValidation.js`. */
export const CART_LINE_MAX_QUANTITY = 99;

/** Tổng số lượng tối đa toàn giỏ / user (mọi SKU cộng chung). */
export const CART_TOTAL_MAX_QUANTITY = 50;

export const CART_BULK_ORDER_MESSAGE =
  'Vui lòng liên hệ chăm sóc khách hàng để đặt số lượng lớn.';

/**
 * @param {Array<{ quantity?: number }>} items
 * @returns {number}
 */
export function sumCartItemQuantities(items = []) {
  return items.reduce(
    (sum, row) => sum + Math.max(0, Number(row.quantity ?? 0)),
    0,
  );
}

/**
 * Tổng giỏ sau khi một SKU đạt `nextLineQuantity`.
 *
 * @param {Array<{ skuId?: string, quantity?: number }>} items
 * @param {string} skuId
 * @param {number} nextLineQuantity
 */
export function computeNextCartTotalQuantity(items, skuId, nextLineQuantity) {
  const skuKey = String(skuId);
  let found = false;
  let total = 0;

  for (const row of items) {
    const rowSku = String(row.skuId ?? '');
    if (rowSku === skuKey) {
      total += Math.max(0, Number(nextLineQuantity));
      found = true;
    } else {
      total += Math.max(0, Number(row.quantity ?? 0));
    }
  }

  if (!found) {
    total += Math.max(0, Number(nextLineQuantity));
  }

  return total;
}

/**
 * @param {Array<{ skuId?: string, quantity?: number }>} items
 * @param {string} skuId
 * @param {number} nextLineQuantity
 */
export function wouldExceedCartTotal(items, skuId, nextLineQuantity) {
  return computeNextCartTotalQuantity(items, skuId, nextLineQuantity)
    > CART_TOTAL_MAX_QUANTITY;
}
