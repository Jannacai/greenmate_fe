/**
 * Giá hiển thị trên ProductCard — giá gốc, giá khách (final), % giảm.
 * Badge % = tổng giảm gốc → giá khách (sale SKU + voucher).
 *
 * @param {object | null | undefined} selectedSku
 * @param {object} product
 */
export function resolveProductCardPricing(selectedSku, product) {
  const basePrice = Number(selectedSku?.sku_price ?? product.product_price_min ?? 0);
  const storedSale = Number(selectedSku?.sku_price_sale ?? 0);
  const hasStoredSale = storedSale > 0 && storedSale < basePrice;
  const finalPrice = selectedSku?.sku_price_final != null
    ? Number(selectedSku.sku_price_final)
    : hasStoredSale
      ? storedSale
      : basePrice;

  const displayPrice = basePrice;
  const displaySale = finalPrice > 0 && finalPrice < basePrice ? finalPrice : null;

  /** Badge % = tổng giảm từ giá gốc → giá khách (sale SKU + voucher cộng dồn) */
  const discountPct = displaySale != null && basePrice > 0
    ? Math.round((1 - displaySale / basePrice) * 100)
    : 0;

  return { displayPrice, displaySale, discountPct };
}

/**
 * Giá một dòng giỏ — **chưa** trừ voucher (chỉ KM thủ công SKU nếu có).
 * Voucher áp ở bước checkout — khác PLP/PDP (`sku_price_final`).
 *
 * @param {object | null | undefined} sku
 * @param {object} [product]
 */
export function resolveCartLinePricing(sku, product = {}) {
  const basePrice = Number(sku?.sku_price ?? product.product_price_min ?? 0);
  const storedSale = Number(sku?.sku_price_sale ?? 0);
  const hadManualSale = storedSale > 0 && storedSale < basePrice;
  const sellingPrice = hadManualSale ? storedSale : basePrice;
  const finalPrice = sku?.sku_price_final != null
    ? Number(sku.sku_price_final)
    : sellingPrice;
  const hasSystemVoucher = Math.round(finalPrice) < Math.round(sellingPrice);
  const originalPrice = hadManualSale ? basePrice : null;

  return {
    price: sellingPrice,
    originalPrice,
    sellingPrice,
    hasSystemVoucher,
  };
}
