import { Suspense } from 'react';
import { notFound, redirect } from 'next/navigation';
import ProductDetailLoadingShell from '@/components/product/pdp/ProductDetailShell';
import ProductDetailRoute from '@/components/product/pdp/ProductDetailRoute';
import { getProductBySlug } from '@/lib/api/product';
import { buildProductPdpMetadata } from '@/lib/products/productPdpMetadata';
import { buildProductDetailHref } from '@/lib/products/productUrls';

/**
 * @param {{ params: Promise<{ slug: string }> }} props
 */
export async function generateMetadata({ params }) {
  const { slug } = await params;
  const { metadata } = await buildProductPdpMetadata(slug);
  return metadata;
}

/**
 * PDP fallback — redirect sang URL có danh mục cấp 2 khi SP đã gán category.
 *
 * @param {{ params: Promise<{ slug: string }> }} props
 */
export default function ProductDetailPage({ params }) {
  return (
    <Suspense fallback={<ProductDetailLoadingShell />}>
      {params.then(({ slug }) => (
        <ProductDetailPageContent slug={slug} />
      ))}
    </Suspense>
  );
}

/** @param {{ slug: string }} props */
async function ProductDetailPageContent({ slug }) {
  const product = await getProductBySlug(slug);

  if (!product) {
    notFound();
  }

  if (product.product_category_slug?.trim()) {
    redirect(buildProductDetailHref({
      product_slug: product.product_slug || slug,
      product_category_slug: product.product_category_slug,
    }));
  }

  return <ProductDetailRoute product={product} />;
}
