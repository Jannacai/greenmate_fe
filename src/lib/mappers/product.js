/**
 * Map response tipjs → shape UI (ProductCard, slider…).
 * List: chỉ pick field card cần — không spread raw (tránh field thừa từ API).
 */

/** @param {any} variation */
function mapVariationForCard(variation) {
  if (!variation || typeof variation !== 'object') {
    return { name: '', options: [], display_mode: 'swatch' };
  }

  return {
    name: variation.name ?? '',
    options: Array.isArray(variation.options) ? variation.options : [],
    display_mode: variation.display_mode === 'overlay' ? 'overlay' : 'swatch',
  };
}

/** @param {any} sku */
function mapSkuForDetail(sku) {
  if (!sku || typeof sku !== 'object') return sku;

  const row = {
    ...sku,
    _id: sku._id != null ? String(sku._id) : sku._id,
    sku_tier_idx: Array.isArray(sku.sku_tier_idx) ? sku.sku_tier_idx : [],
    sku_images: Array.isArray(sku.sku_images) ? sku.sku_images.filter(Boolean) : [],
    sku_videos: Array.isArray(sku.sku_videos) ? sku.sku_videos.filter(Boolean) : [],
    sku_price: Number(sku.sku_price ?? 0),
    sku_price_sale: Number(sku.sku_price_sale ?? 0),
    is_default: Boolean(sku.is_default),
    is_active: sku.is_active !== false,
  };

  if (sku.sku_price_final != null) {
    row.sku_price_final = Number(sku.sku_price_final);
  }

  return row;
}

/** @param {any} sku */
function mapSkuForCard(sku) {
  if (!sku || typeof sku !== 'object') return sku;

  const row = {
    sku_tier_idx: Array.isArray(sku.sku_tier_idx) ? sku.sku_tier_idx : [],
    sku_price: Number(sku.sku_price ?? 0),
    sku_price_sale: Number(sku.sku_price_sale ?? 0),
    sku_images: Array.isArray(sku.sku_images) ? sku.sku_images.filter(Boolean) : [],
    is_default: Boolean(sku.is_default),
    is_active: sku.is_active !== false,
  };

  if (sku.sku_price_final != null) {
    row.sku_price_final = Number(sku.sku_price_final);
  }

  return row;
}

/**
 * @param {any} raw
 * @returns {import('@/lib/api/product').Product}
 */
export function mapProductForCard(raw) {
  if (!raw || typeof raw !== 'object') return raw;

  const badge = raw.product_badge;
  const productBadge = badge?.badge_type && badge.badge_type !== 'none'
    ? { badge_type: badge.badge_type, text: badge.text ?? '' }
    : null;

  return {
    _id: String(raw._id ?? raw.id ?? ''),
    product_slug: raw.product_slug ?? raw.slug ?? '',
    product_name: raw.product_name ?? raw.name ?? '',
    product_code: raw.product_code ?? '',
    product_thumb: raw.product_thumb ?? raw.thumb ?? '',
    product_type: raw.product_type ?? '',
    product_category_id: raw.product_category_id ? String(raw.product_category_id) : null,
    product_category_slug: raw.product_category_slug ?? '',
    product_price_min: Number(raw.product_price_min ?? raw.product_price ?? 0),
    product_price_max: Number(raw.product_price_max ?? raw.product_price ?? 0),
    has_discount: Boolean(raw.has_discount ?? raw.has_voucher_discount),
    has_voucher_discount: Boolean(raw.has_voucher_discount ?? raw.has_discount),
    product_discount_percentage: Number(raw.product_discount_percentage ?? 0),
    product_badge: productBadge,
    product_voucher: raw.product_voucher ?? null,
    active_voucher: raw.active_voucher ?? null,
    product_variations: Array.isArray(raw.product_variations)
      ? raw.product_variations.map(mapVariationForCard)
      : [],
    product_skus: Array.isArray(raw.product_skus)
      ? raw.product_skus.map(mapSkuForCard)
      : [],
  };
}

/**
 * @param {any} raw
 * @returns {import('@/lib/api/product').Product | null}
 */
export function mapProductDetail(raw) {
  if (!raw) return null;
  const mapped = mapProductForCard(raw);
  return {
    ...mapped,
    product_descriptions: raw.product_descriptions ?? raw.description ?? '',
    product_ratingAverage: Number(raw.product_ratingAverage ?? 0) || null,
    product_quantity_sold: Number(raw.product_quantity_sold ?? 0),
    product_attributes: raw.product_attributes ?? null,
    /** PDP — giữ field đầy đủ, chuẩn hóa sku_videos / sku_images */
    product_skus: Array.isArray(raw.product_skus)
      ? raw.product_skus.map(mapSkuForDetail)
      : [],
    product_category_id: raw.product_category_id ? String(raw.product_category_id) : null,
    product_category_slug: raw.product_category_slug ?? '',
    product_shop: raw.product_shop ? String(raw.product_shop) : '',
    product_variations: Array.isArray(raw.product_variations)
      ? raw.product_variations
      : mapped.product_variations,
  };
}
