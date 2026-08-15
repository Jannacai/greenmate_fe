import Link from 'next/link';
import { IconHome } from '@/components/product/pdp/PdpIcons';
import { getCategoryMetaForProduct, getProductSubCategoryMeta } from '@/lib/categories/productCategoryMeta';
import { PDP_BREADCRUMB_ALIGN_MAIN_IMAGE_CLASS, PDP_BREADCRUMB_CLASS, PDP_BREADCRUMB_ICON_CLASS } from '@/lib/shared/breakpoints';
import { cn } from '@/lib/utils';

/**
 * Breadcrumb PDP — Home / Danh mục / Tên SP.
 * Desktop: căn mép trái ảnh lớn (bỏ qua cột thumbnail) khi có nhiều ảnh.
 *
 * @param {{
 *   product: import('@/lib/api/product').Product,
 *   alignWithMainImage?: boolean,
 * }} props
 */
export default function ProductBreadcrumb({ product, alignWithMainImage = false }) {
  const category = getCategoryMetaForProduct(product.product_type);
  const subCategory = getProductSubCategoryMeta(product);

  return (
    <nav
      aria-label="Breadcrumb"
      className={cn(
        'flex items-center gap-1.5 mb-4 lg:mb-6 min-w-0',
        PDP_BREADCRUMB_CLASS,
        alignWithMainImage && PDP_BREADCRUMB_ALIGN_MAIN_IMAGE_CLASS,
      )}
    >
      <Link
        href="/"
        className="flex-shrink-0 text-gray-500 hover:text-brand-primary transition-colors"
        aria-label="Trang chủ"
      >
        <IconHome className={PDP_BREADCRUMB_ICON_CLASS} />
      </Link>
      <span className="flex-shrink-0 text-gray-300" aria-hidden>/</span>
      <Link
        href={category.href}
        className="flex-shrink-0 whitespace-nowrap hover:text-brand-primary hover:underline transition-colors"
      >
        {category.label}
      </Link>
      {subCategory && (
        <>
          <span className="flex-shrink-0 text-gray-300" aria-hidden>/</span>
          <Link
            href={subCategory.href}
            className="flex-shrink-0 whitespace-nowrap hover:text-brand-primary hover:underline transition-colors"
          >
            {subCategory.label}
          </Link>
        </>
      )}
      <span className="flex-shrink-0 text-gray-300" aria-hidden>/</span>
      <span className="truncate text-gray-600 min-w-0">
        {product.product_name}
      </span>
    </nav>
  );
}
