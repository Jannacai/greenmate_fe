import { cache } from 'react';
import ProductRelatedSidebar, { ProductRelatedSlider } from '@/components/product/pdp/ProductRelatedSection';
import { getRelatedProducts } from '@/lib/api/product';
import { getCategoryMetaForProduct } from '@/lib/categories/productCategoryMeta';

/** Dedupe fetch related trong cùng request PDP (sidebar + slider). */
const loadPdpRelatedProducts = cache(async (product) => {
  return getRelatedProducts(product, { limit: 8 });
});

/**
 * Sidebar gợi ý desktop — stream sau above-the-fold (Coolmate-style).
 * @param {{ product: import('@/lib/api/product').Product }} props
 */
export async function ProductDetailRelatedSidebarAsync({ product }) {
  const products = await loadPdpRelatedProducts(product);
  return <ProductRelatedSidebar products={products} />;
}

/**
 * Grid related dưới mô tả — stream, không block LCP PDP.
 * @param {{ product: import('@/lib/api/product').Product }} props
 */
export async function ProductDetailRelatedSliderAsync({ product }) {
  const products = await loadPdpRelatedProducts(product);
  const category = getCategoryMetaForProduct(product.product_type);
  return <ProductRelatedSlider products={products} categoryHref={category.href} />;
}
