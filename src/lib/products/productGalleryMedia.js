/**
 * Gallery PDP — video đầu list, sau đó ảnh (đồng bộ admin preview).
 */

/**
 * @param {{ sku_videos?: string[] } | null | undefined} sku
 * @returns {string | null}
 */
export function resolveSkuGalleryVideo(sku) {
  const video = (sku?.sku_videos ?? []).find(Boolean);
  return video ?? null;
}

/**
 * Video gallery PDP — ưu tiên SKU đang chọn, fallback SKU default / bất kỳ SKU có video.
 *
 * @param {import('@/lib/api/product').Product | null | undefined} product
 * @param {import('@/lib/api/product').ProductSku | null | undefined} selectedSku
 * @returns {string | null}
 */
export function resolveProductGalleryVideo(product, selectedSku) {
  const fromSelected = resolveSkuGalleryVideo(selectedSku);
  if (fromSelected) return fromSelected;

  const skus = product?.product_skus ?? [];
  const defaultSku = skus.find((s) => s.is_default) ?? skus[0] ?? null;
  if (defaultSku && defaultSku !== selectedSku) {
    const fromDefault = resolveSkuGalleryVideo(defaultSku);
    if (fromDefault) return fromDefault;
  }

  for (const sku of skus) {
    const url = resolveSkuGalleryVideo(sku);
    if (url) return url;
  }

  return null;
}

/**
 * @param {number} mediaIndex
 * @param {string | null | undefined} videoUrl
 */
export function isSkuGalleryVideoIndex(mediaIndex, videoUrl) {
  return Boolean(videoUrl) && mediaIndex === 0;
}

/**
 * @param {number} mediaIndex
 * @param {string | null | undefined} videoUrl
 */
export function skuGalleryMediaIndexToImageIndex(mediaIndex, videoUrl) {
  if (!videoUrl) return mediaIndex;
  return Math.max(0, mediaIndex - 1);
}

/**
 * @param {string | null | undefined} videoUrl
 * @param {string[]} [images]
 */
export function countSkuGalleryMediaItems(videoUrl, images = []) {
  return (videoUrl ? 1 : 0) + images.filter(Boolean).length;
}

/**
 * @param {string[]} [images]
 * @returns {string}
 */
export function pickGalleryPosterImage(images = []) {
  const candidate = images.find(
    (img) => typeof img === 'string' && img && !/\/placeholder-product\./.test(img),
  );
  return candidate || images.find(Boolean) || '';
}
