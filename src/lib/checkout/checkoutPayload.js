/**
 * Map form giỏ hàng → payload tipjs checkout.
 */

/**
 * @param {{
 *   salutation: string;
 *   fullName: string;
 *   phone: string;
 *   email?: string;
 * }} form
 */
export function mapContactFromShipping(form) {
  return {
    fullName: form.fullName.trim(),
    email: String(form.email ?? '').trim().toLowerCase(),
    phone: form.phone.trim(),
  };
}

/**
 * @param {{
 *   salutation: string;
 *   fullName: string;
 *   phone: string;
 *   email?: string;
 *   address: string;
 *   province: string;
 *   note?: string;
 * }} form
 */
export function mapShippingFormToApi(form) {
  const recipient = `${form.salutation === 'chi' ? 'Chị' : 'Anh'} ${form.fullName}`.trim();
  const streetParts = [form.address.trim()];
  if (form.note?.trim()) {
    streetParts.push(form.note.trim());
  }

  return {
    street: `${streetParts.join(', ')} (${recipient} — ${form.phone.trim()})`,
    city: form.province.trim(),
    country: 'Việt Nam',
    state: form.email?.trim() ?? '',
  };
}

/**
 * @param {'cod'} method
 */
export function mapPaymentMethodToApi(method) {
  return {
    method: method === 'cod' ? 'cod' : 'cod',
    status: 'pending',
    payment_detail: {},
  };
}

/**
 * @param {import('@/lib/mappers/cart').CartMiniItem[]} items
 * @param {Set<string>} selectedSkuIds
 */
export function buildCheckoutItemProducts(items, selectedSkuIds) {
  return items
    .filter((item) => selectedSkuIds.has(item.skuId))
    .map((item) => ({
      productId: item.productId,
      sku_id: item.skuId,
      shopId: item.shopId,
      quantity: item.quantity,
      price: item.sellingPrice ?? item.price,
    }));
}

/**
 * @param {{
 *   shopId: string;
 *   items: import('@/lib/mappers/cart').CartMiniItem[];
 *   selectedSkuIds: Set<string>;
 *   appliedVoucher?: { code: string } | null;
 * }} params
 */
export function buildShopOrderPayload({ shopId, items, selectedSkuIds, appliedVoucher }) {
  const shopDiscounts = appliedVoucher?.code
    ? [{ shopId, code: appliedVoucher.code }]
    : [];

  return {
    shopId,
    shopDiscounts,
    item_products: buildCheckoutItemProducts(items, selectedSkuIds),
  };
}

/**
 * Form shipping gửi kèm checkout để lưu sổ địa chỉ (không gửi agreePolicy).
 *
 * @param {{
 *   salutation: string;
 *   fullName: string;
 *   phone: string;
 *   email?: string;
 *   address: string;
 *   province: string;
 * }} form
 */
export function mapShippingFormForPersistence(form) {
  return {
    salutation: form.salutation,
    fullName: form.fullName.trim(),
    phone: form.phone.trim(),
    email: String(form.email ?? '').trim().toLowerCase(),
    address: form.address.trim(),
    province: form.province.trim(),
  };
}
