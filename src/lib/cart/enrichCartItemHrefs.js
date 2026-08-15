import { getProductById } from '@/lib/api/product';
import { buildProductDetailHref } from '@/lib/products/productUrls';
import { resolveCartItemHrefFromMeta } from '@/lib/cart/cartItemHref';

/**
 * Bổ sung href PDP cho cart mini — server-only (gọi từ Server Action).
 *
 * @param {import('@/lib/mappers/cart').CartMiniItem[]} items
 * @param {Record<string, import('@/lib/mappers/cart').CartItemMeta>} [metaBySku]
 */
export async function enrichCartItemsWithHrefs(items, metaBySku = {}) {
  if (!items.length) return items;

  /** @type {Map<string, { product_slug?: string, product_category_slug?: string } | null>} */
  const productCache = new Map();

  return Promise.all(items.map(async (item) => {
    const meta = metaBySku[item.skuId] ?? {};
    const hrefFromMeta = resolveCartItemHrefFromMeta(meta);
    if (hrefFromMeta) {
      return { ...item, href: hrefFromMeta };
    }

    if (item.href) return item;

    if (!item.productId) {
      return { ...item, href: '/' };
    }

    if (!productCache.has(item.productId)) {
      const product = await getProductById(item.productId);
      productCache.set(item.productId, product);
    }

    const product = productCache.get(item.productId);
    const href = product
      ? buildProductDetailHref(product)
      : `/san-pham/${item.productId}`;

    return { ...item, href };
  }));
}
