/**
 * Helpers chọn SKU theo variation tier — dùng chung ProductCard & PDP.
 */

/**
 * @param {import('@/lib/api/product').ProductSku[]} skus
 * @param {number[]} tierIdx
 */
export function findSkuByTier(skus, tierIdx) {
  return (
    skus.find(
      (s) =>
        s.sku_tier_idx.length === tierIdx.length
        && s.sku_tier_idx.every((v, i) => v === tierIdx[i]),
    ) ?? null
  );
}

/**
 * @param {import('@/lib/api/product').ProductSku[]} skus
 * @param {number[]} currentTierIdx
 * @param {number} varIdx
 * @param {number} optIdx
 */
export function isOptionAvailable(skus, currentTierIdx, varIdx, optIdx) {
  const testTier = [...currentTierIdx];
  testTier[varIdx] = optIdx;
  const sku = findSkuByTier(skus, testTier);
  return Boolean(sku && sku.is_active !== false);
}

/**
 * Thu thập ảnh gallery từ thumb + SKU (giữ thứ tự, không trùng).
 * @param {import('@/lib/api/product').Product} product
 * @returns {string[]}
 */
export function collectProductGalleryImages(product) {
  const seen = new Set();
  const images = [];

  const push = (url) => {
    if (!url || seen.has(url)) return;
    seen.add(url);
    images.push(url);
  };

  push(product.product_thumb);
  for (const sku of product.product_skus ?? []) {
    for (const img of sku.sku_images ?? []) {
      push(img);
    }
  }
  return images;
}

/**
 * @param {import('@/lib/api/product').ProductVariation[]} variations
 * @param {number[]} tierIdx
 */
export function formatSelectedVariationLabel(variations, tierIdx) {
  return variations
    .map((v, i) => v.options?.[tierIdx[i]])
    .filter(Boolean)
    .join(' / ');
}
