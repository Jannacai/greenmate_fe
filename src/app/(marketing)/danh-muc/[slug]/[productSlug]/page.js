import { Suspense } from 'react';
import { notFound, redirect } from 'next/navigation';
import ProductDetailLoadingShell from '@/components/product/pdp/ProductDetailShell';
import ProductDetailRoute from '@/components/product/pdp/ProductDetailRoute';
import { getProductBySlug } from '@/lib/api/product';
import { buildProductPdpMetadata } from '@/lib/products/productPdpMetadata';
import { buildProductDetailHref } from '@/lib/products/productUrls';

/**
 * @param {{ params: Promise<{ slug: string, productSlug: string }> }} props
 */
export async function generateMetadata({ params }) {
  const { productSlug } = await params;
  const { metadata } = await buildProductPdpMetadata(productSlug);
  return metadata;
}

/**
 * PDP theo danh mục cấp 2 — /danh-muc/[categorySlug]/[productSlug]
 * Shell instant; product fetch trong Suspense (Coolmate production).
 *
 * @param {{ params: Promise<{ slug: string, productSlug: string }> }} props
 */
export default function CategoryProductDetailPage({ params }) {
  return (
    <Suspense fallback={<ProductDetailLoadingShell />}>
      {params.then(({ slug, productSlug }) => (
        <CategoryProductDetailContent slug={slug} productSlug={productSlug} />
      ))}
    </Suspense>
  );
}

/**
 * @param {{ slug: string, productSlug: string }} props
 */
async function CategoryProductDetailContent({ slug, productSlug }) {
  const product = await getProductBySlug(productSlug);

  if (!product) {
    notFound();
  }

  const categorySlug = product.product_category_slug?.trim().toLowerCase();
  const requestedCategory = slug.trim().toLowerCase();

  if (!categorySlug) {
    redirect(`/san-pham/${product.product_slug || productSlug}`);
  }

  if (categorySlug !== requestedCategory) {
    redirect(buildProductDetailHref(product));
  }

  return <ProductDetailRoute product={product} />;
}
