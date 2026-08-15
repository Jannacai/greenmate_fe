import { getProductLiveForCart } from '@/lib/api/product';
import { resolveCartLinePricing } from '@/lib/products/productPricing';
import { formatSelectedVariationLabel } from '@/lib/products/productSku';

/**
 * Ảnh / nhãn biến thể từ catalog — tipjs cart không lưu image.
 *
 * @param {import('@/lib/mappers/cart').CartMiniItem} item
 * @param {import('@/lib/api/product').ProductSku | undefined} sku
 * @param {import('@/lib/api/product').Product} product
 */
function resolveCartLineDisplay(item, sku, product) {
  const image = item.image?.trim()
    || sku?.sku_images?.[0]
    || product.product_thumb
    || '';

  let variantLabel = item.variantLabel?.trim() ?? '';
  if (!variantLabel && sku?.sku_tier_idx?.length && product.product_variations?.length) {
    variantLabel = formatSelectedVariationLabel(product.product_variations, sku.sku_tier_idx);
  }

  const name = item.name && item.name !== 'Sản phẩm'
    ? item.name
    : (product.product_name ?? item.name);

  return { name, image, variantLabel };
}

/**
 * Đồng bộ giá + ảnh hiển thị giỏ từ catalog live (voucher chỉ ở checkout).
 *
 * @param {import('@/lib/mappers/cart').CartMiniItem[]} items
 * @returns {Promise<import('@/lib/mappers/cart').CartMiniItem[]>}
 */
export async function enrichCartItemsWithLivePricing(items) {
  if (!Array.isArray(items) || items.length === 0) return items;

  /** @type {Map<string, import('@/lib/api/product').Product | null>} */
  const productCache = new Map();

  return Promise.all(items.map(async (item) => {
    let product = productCache.get(item.productId);
    if (product === undefined) {
      try {
        product = await getProductLiveForCart(item.productId);
      } catch {
        product = null;
      }
      productCache.set(item.productId, product);
    }

    if (!product) return item;

    const sku = product.product_skus?.find(
      (row) => String(row._id) === String(item.skuId),
    );
    const pricing = resolveCartLinePricing(sku, product);
    const display = resolveCartLineDisplay(item, sku, product);

    return {
      ...item,
      ...display,
      shopId: item.shopId || (product.product_shop ? String(product.product_shop) : ''),
      price: pricing.price,
      originalPrice: pricing.originalPrice,
      sellingPrice: pricing.sellingPrice,
      hasSystemVoucher: pricing.hasSystemVoucher,
    };
  }));
}

/**
 * @param {import('@/lib/mappers/cart').CartMiniItem[]} items
 */
export function summarizeEnrichedCartItems(items) {
  const subtotal = items.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const totalQuantity = items.reduce((sum, item) => sum + item.quantity, 0);
  return {
    items,
    lineCount: items.length,
    totalQuantity,
    subtotal,
  };
}
