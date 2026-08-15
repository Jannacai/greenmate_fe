import { Suspense } from 'react';
import PageContainer from '@/components/common/PageContainer';
import RecentlyViewedTracker from '@/components/features/SearchModal/RecentlyViewedTracker';
import ProductBreadcrumb from '@/components/product/pdp/ProductBreadcrumb';
import ProductDetailView from '@/components/product/pdp/ProductDetailView';
import ProductDescription from '@/components/product/pdp/ProductDescription';
import { ProductDetailRelatedSliderAsync } from '@/components/product/pdp/ProductDetailRelatedAsync';
import { collectProductGalleryImages } from '@/lib/products/productSku';
import { PDP_MAIN_BOX_OUTER_CLASS, PDP_MAIN_BOX_INNER_CLASS } from '@/lib/shared/breakpoints';
import { cn } from '@/lib/utils';

/**
 * Shell PDP — above-the-fold render ngay; related stream sau (Coolmate production).
 *
 * @param {{
 *   product: import('@/lib/api/product').Product,
 * }} props
 */
export default function ProductDetailRoute({ product }) {
  const galleryImages = collectProductGalleryImages(product);

  return (
    <main className="bg-white min-h-screen overflow-x-clip">
      <RecentlyViewedTracker product={product} />
      <section
        className={cn(PDP_MAIN_BOX_OUTER_CLASS, 'pt-4 lg:pt-6')}
        aria-label="Thông tin sản phẩm"
      >
        <div className={PDP_MAIN_BOX_INNER_CLASS}>
          <ProductBreadcrumb
            product={product}
            alignWithMainImage={galleryImages.length > 1}
          />
          <ProductDetailView product={product} />
        </div>
      </section>

      <PageContainer className="pb-8 lg:pb-16">
        <ProductDescription
          html={product.product_descriptions}
          productName={product.product_name}
        />
      </PageContainer>

      <Suspense fallback={null}>
        <ProductDetailRelatedSliderAsync product={product} />
      </Suspense>
    </main>
  );
}
