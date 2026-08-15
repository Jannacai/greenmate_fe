/**
 * Map response tipjs cart → shape UI mini-cart / success modal.
 */

import { resolveCartItemHrefFromMeta } from '@/lib/cart/cartItemHref';

/**
 * @typedef {Object} CartItemMeta
 * @property {string} [image]
 * @property {string} [variantLabel]
 * @property {number} [originalPrice]
 * @property {string} [productSlug]
 * @property {string} [productCategorySlug]
 * @property {string} [href]
 */

/**
 * @typedef {Object} CartMiniItem
 * @property {string} productId
 * @property {string} skuId
 * @property {string} shopId
 * @property {string} name
 * @property {string} variantLabel
 * @property {string} [image]
 * @property {string} href
 * @property {number} price
 * @property {number | null} originalPrice
 * @property {number} [sellingPrice]
 * @property {boolean} [hasSystemVoucher]
 * @property {number} quantity
 */

/**
 * @param {unknown} cartRaw
 * @param {Record<string, CartItemMeta>} [metaBySku]
 */
export function mapCartForMini(cartRaw, metaBySku = {}) {
  const products = cartRaw?.cart_products;
  if (!Array.isArray(products) || products.length === 0) {
    return {
      items: [],
      lineCount: 0,
      totalQuantity: 0,
      subtotal: 0,
    };
  }

  /** @type {CartMiniItem[]} */
  const items = products.map((line) => {
    const skuId = String(line.sku_id ?? '');
    const meta = metaBySku[skuId] ?? {};
    const price = Number(line.price ?? 0);
    const quantity = Number(line.quantity ?? 1);

    return {
      productId: String(line.productId ?? ''),
      skuId,
      shopId: String(line.shopId ?? ''),
      name: line.name ?? 'Sản phẩm',
      variantLabel: meta.variantLabel ?? line.sku_code ?? '',
      image: meta.image ?? '',
      href: resolveCartItemHrefFromMeta(meta),
      price,
      originalPrice: meta.originalPrice != null && meta.originalPrice > price
        ? Number(meta.originalPrice)
        : null,
      quantity,
    };
  });

  const subtotal = items.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const totalQuantity = items.reduce((sum, item) => sum + item.quantity, 0);

  return {
    items,
    lineCount: items.length,
    totalQuantity,
    subtotal,
  };
}

/**
 * Tổng hợp từ danh sách CartMiniItem (guest cart local).
 * @param {CartMiniItem[]} items
 */
export function summarizeCartItems(items) {
  const subtotal = items.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const totalQuantity = items.reduce((sum, item) => sum + item.quantity, 0);
  return {
    items,
    lineCount: items.length,
    totalQuantity,
    subtotal,
  };
}

/**
 * @param {number} amount
 */
export function formatVnd(amount) {
  if (!Number.isFinite(amount)) return '—';
  return `${amount.toLocaleString('vi-VN')}đ`;
}
