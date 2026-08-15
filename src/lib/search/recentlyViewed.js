/**
 * Sản phẩm đã xem gần đây — localStorage client-only.
 *
 * @typedef {Object} RecentlyViewedProduct
 * @property {string} _id
 * @property {string} product_slug
 * @property {string} product_name
 * @property {string} product_thumb
 * @property {string} [product_category_slug]
 * @property {number} viewedAt
 */

const STORAGE_KEY = 'gm:recently-viewed';
const MAX_ITEMS = 8;

function canUseStorage() {
  return typeof window !== 'undefined' && typeof window.localStorage !== 'undefined';
}

/**
 * @returns {RecentlyViewedProduct[]}
 */
export function readRecentlyViewed() {
  if (!canUseStorage()) return [];

  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed
      .filter((item) => item?._id && item?.product_name)
      .slice(0, MAX_ITEMS);
  } catch {
    return [];
  }
}

/**
 * @param {RecentlyViewedProduct} product
 */
export function pushRecentlyViewed(product) {
  if (!canUseStorage() || !product?._id) return;

  const entry = {
    _id: String(product._id),
    product_slug: product.product_slug ?? '',
    product_name: product.product_name ?? '',
    product_thumb: product.product_thumb ?? '',
    product_category_slug: product.product_category_slug ?? '',
    viewedAt: Date.now(),
  };

  const next = [
    entry,
    ...readRecentlyViewed().filter((item) => item._id !== entry._id),
  ].slice(0, MAX_ITEMS);

  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  } catch {
    /* quota / private mode */
  }
}
