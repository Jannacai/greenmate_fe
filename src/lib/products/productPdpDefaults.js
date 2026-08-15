import { resolveVoucherStripForCard } from '@/lib/vouchers/productVoucher';
import {
  countSkuGalleryMediaItems,
  pickGalleryPosterImage,
  resolveProductGalleryVideo,
} from '@/lib/products/productGalleryMedia';
import {
  collectProductGalleryImages,
  findSkuByTier,
} from '@/lib/products/productSku';
import { resolveProductCardPricing } from '@/lib/products/productPricing';

/**
 * SKU mặc định cho SSR PDP (default flag hoặc SKU đầu tiên).
 * @param {import('@/lib/api/product').Product} product
 */
export function getDefaultProductSku(product) {
  const skus = product.product_skus ?? [];
  return skus.find((s) => s.is_default) ?? skus[0] ?? null;
}

/**
 * @param {import('@/lib/api/product').Product} product
 * @param {import('@/lib/api/product').ProductSku | null} defaultSku
 */
export function getDefaultTierIdx(product, defaultSku) {
  const variations = product.product_variations ?? [];
  return variations.map((_, i) => defaultSku?.sku_tier_idx?.[i] ?? 0);
}

/**
 * Ảnh gallery theo SKU (ưu tiên sku_images).
 * @param {import('@/lib/api/product').Product} product
 * @param {import('@/lib/api/product').ProductSku | null} sku
 */
export function getProductGalleryImagesForSku(product, sku) {
  const skuImages = (sku?.sku_images ?? []).filter(Boolean);
  if (skuImages.length) {
    const rest = collectProductGalleryImages(product).filter(
      (img) => !skuImages.includes(img),
    );
    return [...skuImages, ...rest];
  }
  return collectProductGalleryImages(product);
}

/**
 * Defaults SSR PDP — default SKU, gallery, voucher, pricing anchor.
 * @param {import('@/lib/api/product').Product} product
 */
export function getProductPdpDefaults(product) {
  const defaultSku = getDefaultProductSku(product);
  const defaultTierIdx = getDefaultTierIdx(product, defaultSku);
  const galleryImages = getProductGalleryImagesForSku(product, defaultSku);
  const galleryVideo = resolveProductGalleryVideo(product, defaultSku);
  const voucher = resolveVoucherStripForCard(
    product.product_voucher,
    product.active_voucher,
  );
  const mediaCount = countSkuGalleryMediaItems(galleryVideo, galleryImages);
  const pricing = resolveProductCardPricing(defaultSku, {
    product_price_min: product.product_price_min,
    has_discount: product.has_discount,
    product_discount_percentage: product.product_discount_percentage,
  });

  return {
    defaultSku,
    defaultTierIdx,
    galleryImages,
    galleryVideo,
    voucher,
    mediaCount,
    pricing,
    posterImage: pickGalleryPosterImage(galleryImages),
  };
}

export { findSkuByTier, collectProductGalleryImages };
