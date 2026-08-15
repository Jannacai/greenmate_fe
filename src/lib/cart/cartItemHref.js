import { buildProductDetailHref } from '@/lib/products/productUrls';

/**
 * Resolve href PDP từ meta local (guest / setItemMeta) — safe cho client bundle.
 *
 * @param {import('@/lib/mappers/cart').CartItemMeta} meta
 */
export function resolveCartItemHrefFromMeta(meta = {}) {
  if (meta.href) return meta.href;
  if (meta.productSlug) {
    return buildProductDetailHref({
      product_slug: meta.productSlug,
      product_category_slug: meta.productCategorySlug ?? '',
    });
  }
  return '';
}
