import CategoryBadgeProductSlider from '@/components/category/CategoryBadgeProductSlider';
import { getProductsByBadgeForCategory } from '@/lib/api/product';
import { getCategoryMetaForProduct } from '@/lib/categories/productCategoryMeta';

const FEATURED_LIMIT = 12;

/**
 * Server block — sản phẩm mới / bán chạy theo badge + product_type (danh mục cấp 1).
 *
 * @param {{
 *   productType: 'dryseed' | 'milkseed' | 'combo',
 *   viewMoreHref?: string,
 * }} props
 */
export default async function CategoryBadgeProductSection({
  productType,
  viewMoreHref,
}) {
  const [newProducts, hotProducts] = await Promise.all([
    getProductsByBadgeForCategory({
      type: productType,
      badgeType: 'new',
      limit: FEATURED_LIMIT,
    }),
    getProductsByBadgeForCategory({
      type: productType,
      badgeType: 'hot',
      limit: FEATURED_LIMIT,
    }),
  ]);

  if (!newProducts.length && !hotProducts.length) {
    return null;
  }

  const href = viewMoreHref ?? getCategoryMetaForProduct(productType).href;

  return (
    <CategoryBadgeProductSlider
      newProducts={newProducts}
      hotProducts={hotProducts}
      viewMoreHref={href}
    />
  );
}
