import { getProductBySlug } from '@/lib/api/product';
import { buildProductCanonicalPath } from '@/lib/products/productUrls';
import { getServerEnv } from '@/lib/shared/env';

/**
 * Metadata PDP dùng chung — tránh duplicate giữa /san-pham và /danh-muc/.../...
 *
 * @param {string} productSlug
 * @param {string} [fallbackSlug]
 */
export async function buildProductPdpMetadata(productSlug, fallbackSlug = '') {
  const product = await getProductBySlug(productSlug);

  if (!product) {
    return { product: null, metadata: { title: 'Không tìm thấy sản phẩm | GreenMate' } };
  }

  const { siteUrl } = getServerEnv();
  const description = product.product_descriptions
    ? product.product_descriptions.replace(/<[^>]+>/g, '').slice(0, 160)
    : `Mua ${product.product_name} chính hãng tại GreenMate. Giao hàng nhanh toàn quốc.`;

  const canonicalPath = buildProductCanonicalPath(product, fallbackSlug || productSlug);

  return {
    product,
    metadata: {
      title: `${product.product_name} | GreenMate`,
      description,
      alternates: {
        canonical: `${siteUrl}${canonicalPath}`,
      },
      openGraph: {
        title: product.product_name,
        description,
        images: product.product_thumb ? [{ url: product.product_thumb }] : [],
        url: `${siteUrl}${canonicalPath}`,
        type: 'website',
      },
    },
  };
}
