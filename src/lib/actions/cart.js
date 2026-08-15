'use server';

import { revalidateTag } from 'next/cache';
import { z } from 'zod';
import { addToCart as addToCartApi, getUserCart, removeCartItemBySku, updateCartItem } from '@/lib/api/cart';
import { getProductLiveForCart } from '@/lib/api/product';
import { previewOrderDiscount } from '@/lib/api/discount';
import { resolveCartLinePricing } from '@/lib/products/productPricing';
import { formatSelectedVariationLabel } from '@/lib/products/productSku';
import { enrichCartItemsWithHrefs } from '@/lib/cart/enrichCartItemHrefs';
import {
  enrichCartItemsWithLivePricing,
  summarizeEnrichedCartItems,
} from '@/lib/cart/enrichCartPricing';
import {
  CART_BULK_ORDER_MESSAGE,
  CART_LINE_MAX_QUANTITY,
} from '@/lib/cart/cartLimits';
import { clearUserSessionCookies, getUserSessionFromCookies } from '@/lib/auth/clearSession';
import { hasUserSession, requireUserSession } from '@/lib/auth/requireUserSession';
import { mapActionAuthError } from '@/lib/auth/sessionInvalid';
import { mapCartForMini } from '@/lib/mappers/cart';
import { toSafeUserMessage, VOUCHER_APPLY_ERROR } from '@/lib/shared/actionError';

const addToCartSchema = z.object({
  productId: z.string().min(1),
  sku_id: z.string().min(1),
  shopId: z.string().min(1),
  quantity: z.coerce.number().int().min(1).max(CART_LINE_MAX_QUANTITY),
});

const cartDisplaySchema = z.object({
  name: z.string().optional(),
  variantLabel: z.string().optional(),
  image: z.string().optional(),
  price: z.coerce.number().optional(),
  originalPrice: z.coerce.number().nullable().optional(),
  productSlug: z.string().optional(),
  productCategorySlug: z.string().optional(),
  href: z.string().optional(),
});

const addToCartPayloadSchema = addToCartSchema.extend({
  display: cartDisplaySchema.optional(),
});

const removeCartLineSchema = z.object({
  productId: z.string().min(1),
  sku_id: z.string().min(1),
  shopId: z.string().min(1),
});

const guestMergeLineSchema = z.object({
  productId: z.string().min(1),
  sku_id: z.string().min(1),
  shopId: z.string().min(1),
  quantity: z.coerce.number().int().min(1).max(CART_LINE_MAX_QUANTITY),
});

const refreshGuestLineSchema = z.object({
  productId: z.string().min(1),
  skuId: z.string().min(1),
  quantity: z.coerce.number().int().min(1).max(CART_LINE_MAX_QUANTITY),
});

const applyCartVoucherLineSchema = z.object({
  productId: z.string().min(1),
  skuId: z.string().min(1),
  quantity: z.coerce.number().int().min(1).max(CART_LINE_MAX_QUANTITY),
  sellingPrice: z.coerce.number().min(0),
  hasAutoVoucher: z.boolean().optional(),
});

const applyCartVoucherSchema = z.object({
  code: z.string().trim().min(1).max(64),
  shopId: z.string().min(1),
  items: z.array(applyCartVoucherLineSchema).min(1).max(50),
});

function emptyCartSummary() {
  return {
    isLoggedIn: false,
    items: [],
    lineCount: 0,
    totalQuantity: 0,
    subtotal: 0,
  };
}

/**
 * @param {unknown} error
 * @param {string} [fallback]
 */
function mapCartActionError(error, fallback = 'Không thể thực hiện thao tác giỏ hàng') {
  const mapped = mapActionAuthError(error, fallback);
  if (mapped) return mapped;
  if (error?.name === 'RateLimitError') {
    return { error: error.message, rateLimited: true };
  }
  return { error: toSafeUserMessage(error, fallback) };
}

/**
 * @param {string} [fromPath]
 */
async function guardCartSession(fromPath = '/cart') {
  try {
    await requireUserSession(fromPath);
    return null;
  } catch (error) {
    return mapActionAuthError(error);
  }
}

/**
 * @param {Record<string, import('@/lib/mappers/cart').CartItemMeta>} metaBySku
 * @param {{ skipLiveEnrich?: boolean }} [options]
 */
async function fetchCartSummary(metaBySku = {}, { skipLiveEnrich = false } = {}) {
  const cartRaw = await getUserCart();
  const cartId = cartRaw?._id ? String(cartRaw._id) : '';

  if (!cartRaw || Array.isArray(cartRaw) || !cartRaw?.cart_products?.length) {
    return { ...mapCartForMini(null, metaBySku), cartId };
  }

  const mapped = mapCartForMini(cartRaw, metaBySku);
  let items = await enrichCartItemsWithHrefs(mapped.items, metaBySku);
  if (!skipLiveEnrich) {
    items = await enrichCartItemsWithLivePricing(items);
  }
  const summary = summarizeEnrichedCartItems(items);
  return { ...summary, cartId };
}

/**
 * Đồng bộ giỏ khách (localStorage) lên tipjs sau login.
 *
 * @param {unknown} lines
 */
export async function mergeGuestCartLines(lines) {
  const authError = await guardCartSession('/cart');
  if (authError) return authError;

  const parsed = z.array(guestMergeLineSchema).max(50).safeParse(lines);
  if (!parsed.success || parsed.data.length === 0) {
    return { merged: 0 };
  }

  let merged = 0;
  for (const line of parsed.data) {
    try {
      await addToCartApi({
        productId: line.productId,
        sku_id: line.sku_id,
        shopId: line.shopId,
        quantity: line.quantity,
      });
      merged += 1;
    } catch (err) {
      const mapped = mapActionAuthError(err);
      if (mapped) return mapped;
      // Bỏ qua dòng lỗi — giá/SKU có thể đổi sau khi khách thêm local
    }
  }

  if (merged > 0) {
    revalidateTag('cart', 'max');
  }

  return { merged };
}

export async function addToCartAction(prevState, formData) {
  const authError = await guardCartSession('/cart');
  if (authError) return authError;

  const parsed = addToCartSchema.safeParse({
    productId: formData.get('productId'),
    sku_id: formData.get('sku_id'),
    shopId: formData.get('shopId'),
    quantity: formData.get('quantity') ?? 1,
  });

  if (!parsed.success) {
    return { fieldErrors: parsed.error.flatten().fieldErrors };
  }

  try {
    await addToCartApi(parsed.data);
    revalidateTag('cart', 'max');
    const summary = await fetchCartSummary();
    return { success: true, ...summary };
  } catch (err) {
    return mapCartActionError(err, 'Không thể thêm vào giỏ hàng');
  }
}

/**
 * Thêm giỏ từ PDP — user đã login.
 *
 * @param {z.infer<typeof addToCartPayloadSchema>} payload
 */
export async function addToCartPayloadAction(payload) {
  const authError = await guardCartSession('/cart');
  if (authError) return authError;

  const parsed = addToCartPayloadSchema.safeParse(payload);
  if (!parsed.success) {
    return { error: 'Dữ liệu không hợp lệ' };
  }

  const { display, ...cartPayload } = parsed.data;

  try {
    await addToCartApi(cartPayload);

    const metaBySku = display
      ? { [cartPayload.sku_id]: display }
      : {};

    const summary = await fetchCartSummary(metaBySku);
    revalidateTag('cart', 'max');

    return {
      success: true,
      ...summary,
      added: display ?? null,
    };
  } catch (err) {
    return mapCartActionError(err, 'Không thể thêm vào giỏ hàng');
  }
}

/**
 * Lấy giỏ user — không redirect nếu chưa login.
 *
 * @param {Record<string, import('@/lib/mappers/cart').CartItemMeta>} [metaBySku]
 */
/**
 * Kiểm tra đăng nhập — verify JWT tipjs (không chỉ cookie có mặt).
 *
 * @returns {Promise<{ isLoggedIn: boolean }>}
 */
export async function getCartAuthStateAction() {
  return { isLoggedIn: await hasUserSession() };
}

export async function getCartSummaryAction(metaBySku = {}) {
  const session = await getUserSessionFromCookies();
  if (!session?.accessToken || !session?.clientId) {
    return emptyCartSummary();
  }

  try {
    const summary = await fetchCartSummary(metaBySku);
    return { isLoggedIn: true, ...summary };
  } catch (err) {
    const mapped = mapActionAuthError(err, 'Không thể tải giỏ hàng');
    if (mapped) {
      if (mapped.sessionInvalid) {
        await clearUserSessionCookies();
      }
      return { ...emptyCartSummary(), ...mapped };
    }
    return { ...emptyCartSummary(), error: 'Không thể tải giỏ hàng' };
  }
}

/**
 * Đồng bộ giá guest cart từ catalog live (không cần login).
 *
 * @param {Array<{ productId: string, skuId: string, quantity: number }>} lines
 */
export async function refreshGuestCartLinesAction(lines) {
  const parsed = z.array(refreshGuestLineSchema).max(50).safeParse(lines);
  if (!parsed.success || parsed.data.length === 0) {
    return { items: [] };
  }

  const stubItems = parsed.data.map((line) => ({
    productId: line.productId,
    skuId: line.skuId,
    shopId: '',
    name: '',
    variantLabel: '',
    image: '',
    href: '',
    price: 0,
    originalPrice: null,
    quantity: line.quantity,
  }));

  const items = await enrichCartItemsWithLivePricing(stubItems);
  return {
    items: items.map((item) => ({
      skuId: item.skuId,
      shopId: item.shopId,
      price: item.price,
      originalPrice: item.originalPrice,
      sellingPrice: item.sellingPrice,
      hasSystemVoucher: item.hasSystemVoucher,
    })),
  };
}

/**
 * Áp dụng mã voucher đơn hàng (nhập tay) — POST /discount/amout.
 *
 * @param {{ code: string, shopId: string, items: z.infer<typeof applyCartVoucherLineSchema>[] }} payload
 */
export async function applyCartVoucherAction(payload) {
  const parsed = applyCartVoucherSchema.safeParse(payload);
  if (!parsed.success) {
    return { error: 'Dữ liệu không hợp lệ' };
  }

  const session = await getUserSessionFromCookies();

  const { code, shopId, items } = parsed.data;

  const stubItems = items.map((item) => ({
    productId: item.productId,
    skuId: item.skuId,
    shopId,
    quantity: item.quantity,
    price: 0,
    originalPrice: null,
    sellingPrice: 0,
    hasSystemVoucher: false,
    name: '',
    variantLabel: '',
    image: '',
    href: '',
  }));

  const enriched = await enrichCartItemsWithLivePricing(stubItems);
  const priceBySku = new Map(
    enriched.map((row) => [row.skuId, row.sellingPrice ?? row.price]),
  );

  try {
    const result = await previewOrderDiscount({
      code,
      shopId,
      userId: session?.clientId ?? undefined,
      products: items.map((item) => ({
        productId: item.productId,
        sku_id: item.skuId,
        price: priceBySku.get(item.skuId) ?? item.sellingPrice,
        quantity: item.quantity,
      })),
    });

    if (!result.discount || result.discount <= 0) {
      return { error: 'Mã giảm giá không áp dụng được cho đơn hàng này' };
    }

    return {
      success: true,
      code: code.trim().toUpperCase(),
      discount: Math.round(result.discount),
      eligibleSubtotal: Math.round(result.totalOrder),
      totalAfterDiscount: Math.round(result.total),
    };
  } catch (err) {
    return { error: toSafeUserMessage(err, VOUCHER_APPLY_ERROR) };
  }
}

const cartLineVariantPickerSchema = z.object({
  productId: z.string().min(1),
  skuId: z.string().min(1),
});

const swapCartLineVariantSchema = z.object({
  productId: z.string().min(1),
  oldSkuId: z.string().min(1),
  newSkuId: z.string().min(1),
  shopId: z.string().min(1),
  quantity: z.coerce.number().int().min(1).max(CART_LINE_MAX_QUANTITY),
  old_quantity: z.coerce.number().int().min(1),
});

/**
 * Dữ liệu picker biến thể cho một dòng giỏ — đọc catalog public, không cần login.
 *
 * @param {z.infer<typeof cartLineVariantPickerSchema>} payload
 */
export async function getCartLineVariantPickerAction(payload) {
  const parsed = cartLineVariantPickerSchema.safeParse(payload);
  if (!parsed.success) {
    return { error: 'Dữ liệu không hợp lệ' };
  }

  const { productId, skuId } = parsed.data;

  try {
    const product = await getProductLiveForCart(productId);
    if (!product) {
      return { error: 'Không tải được sản phẩm' };
    }

    const variations = product.product_variations ?? [];
    if (!variations.length) {
      return { success: true, hasVariants: false };
    }

    const sku = product.product_skus?.find((row) => String(row._id) === skuId);
    const selectedTierIdx = sku?.sku_tier_idx?.length
      ? sku.sku_tier_idx
      : variations.map(() => 0);

    return {
      success: true,
      hasVariants: true,
      shopId: product.product_shop ? String(product.product_shop) : '',
      name: product.product_name ?? '',
      productSlug: product.product_slug ?? '',
      productCategorySlug: product.product_category_slug ?? '',
      variantLabel: formatSelectedVariationLabel(variations, selectedTierIdx),
      variations: variations.map((variation) => ({
        _id: variation._id ? String(variation._id) : '',
        name: variation.name ?? '',
        options: variation.options ?? [],
      })),
      skus: (product.product_skus ?? []).map((row) => ({
        _id: String(row._id),
        sku_tier_idx: row.sku_tier_idx ?? [],
        is_active: row.is_active !== false,
        image: row.sku_images?.[0] ?? '',
      })),
      selectedTierIdx,
    };
  } catch (err) {
    const mapped = mapActionAuthError(err);
    if (mapped) return mapped;
    return { error: 'Không tải được biến thể sản phẩm' };
  }
}

/**
 * @param {import('@/lib/api/product').Product} product
 * @param {import('@/lib/api/product').ProductSku | undefined} sku
 */
function buildCartSkuDisplayMeta(product, sku) {
  const pricing = resolveCartLinePricing(sku, product);
  const variantLabel = sku?.sku_tier_idx?.length
    ? formatSelectedVariationLabel(product.product_variations ?? [], sku.sku_tier_idx)
    : '';

  return {
    image: sku?.sku_images?.[0] || product.product_thumb || '',
    variantLabel,
    originalPrice: pricing.originalPrice,
    productSlug: product.product_slug ?? '',
    productCategorySlug: product.product_category_slug ?? '',
  };
}

/**
 * Đổi SKU dòng giỏ user — xóa dòng cũ + thêm SKU mới cùng số lượng.
 *
 * @param {z.infer<typeof swapCartLineVariantSchema>} payload
 */
export async function swapCartLineVariantAction(payload) {
  const authError = await guardCartSession('/cart');
  if (authError) return authError;

  const parsed = swapCartLineVariantSchema.safeParse(payload);
  if (!parsed.success) {
    return { error: 'Dữ liệu không hợp lệ' };
  }

  const { productId, oldSkuId, newSkuId, shopId, quantity, old_quantity } = parsed.data;

  if (oldSkuId === newSkuId) {
    const summary = await fetchCartSummary();
    return { success: true, ...summary };
  }

  try {
    await removeCartItemBySku(oldSkuId);
    await addToCartApi({
      productId,
      sku_id: newSkuId,
      shopId,
      quantity,
    });

    const product = await getProductLiveForCart(productId);
    const newSku = product?.product_skus?.find((row) => String(row._id) === newSkuId);
    const metaBySku = product && newSku
      ? { [newSkuId]: buildCartSkuDisplayMeta(product, newSku) }
      : {};

    revalidateTag('cart', 'max');
    const summary = await fetchCartSummary(metaBySku);
    return { success: true, ...summary };
  } catch (err) {
    return mapCartActionError(err, 'Không thể đổi biến thể');
  }
}

const updateCartQuantitySchema = z.object({
  productId: z.string().min(1),
  sku_id: z.string().min(1),
  shopId: z.string().min(1),
  quantity: z.coerce.number().int().min(0).max(CART_LINE_MAX_QUANTITY),
  old_quantity: z.coerce.number().int().min(0).optional(),
});

/**
 * @param {z.infer<typeof updateCartQuantitySchema>} payload
 */
export async function updateCartQuantityAction(payload) {
  const authError = await guardCartSession('/cart');
  if (authError) return authError;

  const parsed = updateCartQuantitySchema.safeParse(payload);
  if (!parsed.success) {
    return { error: 'Dữ liệu không hợp lệ' };
  }

  const { productId, sku_id, shopId, quantity, old_quantity } = parsed.data;

  try {
    if (quantity === 0) {
      await updateCartItem({ productId, sku_id, shopId, quantity: 0, old_quantity });
    } else {
      await updateCartItem({ productId, sku_id, shopId, quantity, old_quantity });
    }
    // Không GET /cart sau mỗi +/- — client đã optimistic; tránh race summary rỗng + thêm request.
    return {
      success: true,
      quantitySynced: true,
      skuId: sku_id,
      quantity,
    };
  } catch (err) {
    return mapCartActionError(err, 'Không thể cập nhật số lượng');
  }
}

/**
 * @param {z.infer<typeof removeCartLineSchema>} payload
 */
export async function removeCartLineAction(payload) {
  const authError = await guardCartSession('/cart');
  if (authError) return authError;

  const parsed = removeCartLineSchema.safeParse(payload);
  if (!parsed.success) {
    return { error: 'Dữ liệu không hợp lệ' };
  }

  const { productId, sku_id, shopId } = parsed.data;

  try {
    await removeCartItemBySku(sku_id);
    revalidateTag('cart', 'max');
    // Không GET /cart sau xóa — client patch local; tránh race summary rỗng bị guard oan.
    return {
      success: true,
      lineRemoved: true,
      skuId: sku_id,
    };
  } catch (err) {
    return mapCartActionError(err, 'Không thể xóa sản phẩm');
  }
}
