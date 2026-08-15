/** Prefetch HTML PDP khi link trong viewport — soft nav giống Coolmate production */
export const PRODUCT_DETAIL_LINK_PREFETCH = true;

/**
 * URL chi tiết sản phẩm — ưu tiên danh mục cấp 2.
 *
 * @param {{ _id?: string, product_slug?: string, product_category_slug?: string } | null | undefined} product
 * @returns {string}
 */
export function buildProductDetailHref(product) {
  const productSlug = product?.product_slug?.trim() || product?._id;
  const categorySlug = product?.product_category_slug?.trim().toLowerCase();

  if (categorySlug && productSlug) {
    return `/danh-muc/${categorySlug}/${productSlug}`;
  }

  if (productSlug) {
    return `/san-pham/${productSlug}`;
  }

  return '/';
}

/**
 * @param {{ product_slug?: string, product_category_slug?: string } | null | undefined} product
 * @param {string} [fallbackSlug]
 * @returns {string}
 */
export function buildProductCanonicalPath(product, fallbackSlug = '') {
  const slug = product?.product_slug?.trim() || fallbackSlug;
  if (!slug) return '/';

  return buildProductDetailHref({
    ...product,
    product_slug: slug,
  });
}
