import { Suspense } from 'react';
import ProductDetailClient from '@/components/product/pdp/ProductDetailClient';
import ProductDetailStaticHeader from '@/components/product/pdp/ProductDetailStaticHeader';
import ProductDetailStaticPrice from '@/components/product/pdp/ProductDetailStaticPrice';
import ProductGalleryStatic from '@/components/product/pdp/ProductGalleryStatic';
import ProductServicePolicies from '@/components/product/pdp/ProductServicePolicies';
import { ProductDetailRelatedSidebarAsync } from '@/components/product/pdp/ProductDetailRelatedAsync';
import { getProductPdpDefaults } from '@/lib/products/productPdpDefaults';

/**
 * PDP orchestrator — Server Component: SSR gallery LCP + header + giá default;
 * client island cho biến thể, cart, gallery tương tác (§IX).
 *
 * Related sidebar stream qua Suspense — không block paint above-the-fold.
 *
 * @param {{
 *   product: import('@/lib/api/product').Product,
 * }} props
 */
export default function ProductDetailView({ product }) {
  const defaults = getProductPdpDefaults(product);
  const firstImage = defaults.galleryImages[0] ?? product.product_thumb;
  const hasMultiple = defaults.mediaCount > 1;
  const showThumbColumn = Boolean(defaults.galleryVideo) || hasMultiple;

  return (
    <ProductDetailClient
      product={product}
      galleryStatic={(
        <ProductGalleryStatic
          image={firstImage}
          productName={product.product_name}
          voucher={product.has_voucher_discount ? defaults.voucher : null}
          hasMultiple={hasMultiple}
          showThumbColumn={showThumbColumn}
        />
      )}
      headerStatic={<ProductDetailStaticHeader product={product} />}
      priceStatic={<ProductDetailStaticPrice pricing={defaults.pricing} />}
      policiesStatic={<ProductServicePolicies />}
    >
      <Suspense fallback={null}>
        <ProductDetailRelatedSidebarAsync product={product} />
      </Suspense>
    </ProductDetailClient>
  );
}
