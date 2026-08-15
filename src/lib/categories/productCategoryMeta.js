/**
 * Meta danh mục theo product_type — breadcrumb PDP.
 */

/** @type {Record<string, { label: string, href: string }>} */
const CATEGORY_L1_BY_TYPE = {
  dryseed: { label: 'Hạt Dinh Dưỡng', href: '/hat-dinh-duong' },
  milkseed: { label: 'Sữa Hạt Organic', href: '/sua-hat-organic' },
  combo: { label: 'Combo', href: '/hat-dinh-duong' },
};

/**
 * @param {string} [productType]
 * @returns {{ label: string, href: string }}
 */
export function getCategoryMetaForProduct(productType) {
  return CATEGORY_L1_BY_TYPE[productType] ?? CATEGORY_L1_BY_TYPE.dryseed;
}

/**
 * Breadcrumb L2 khi SP đã gán danh mục cấp 2.
 *
 * @param {import('@/lib/api/product').Product} product
 * @returns {{ label: string, href: string } | null}
 */
export function getProductSubCategoryMeta(product) {
  const slug = product?.product_category_slug?.trim();
  if (!slug) return null;

  return {
    label: product.product_category_name ?? slug.replace(/-/g, ' '),
    href: `/danh-muc/${slug}`,
  };
}

/**
 * @param {import('@/lib/api/product').Product} product
 * @param {{ category_name?: string } | null} [categoryDetail]
 */
export function enrichProductCategoryMeta(product, categoryDetail = null) {
  if (!product) return product;

  const name = categoryDetail?.category_name
    ?? product.product_category_name
    ?? null;

  return {
    ...product,
    product_category_name: name,
  };
}
