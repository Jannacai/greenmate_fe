'use server';

import { revalidatePath, revalidateTag } from 'next/cache';
import { z } from 'zod';
import {
  guestPlaceCheckoutOrder,
  guestReviewCheckout,
  placeCheckoutOrder,
  reviewCartAvailability,
  reviewCheckout,
} from '@/lib/api/checkout';
import { getUserCart, updateCartItem } from '@/lib/api/cart';
import { cartShippingSchema } from '@/lib/cart/cartPageUtils';
import {
  buildShopOrderPayload,
  mapContactFromShipping,
  mapPaymentMethodToApi,
  mapShippingFormToApi,
  mapShippingFormForPersistence,
} from '@/lib/checkout/checkoutPayload';
import { requireUserSession } from '@/lib/auth/requireUserSession';
import { mapActionAuthError } from '@/lib/auth/sessionInvalid';
import { enrichCartItemsWithLivePricing } from '@/lib/cart/enrichCartPricing';
import { mapCheckoutAvailability } from '@/lib/mappers/checkoutAvailability';
import {
  CHECKOUT_CART_CHANGED_ERROR,
  CHECKOUT_PLACE_ERROR,
  CHECKOUT_REVIEW_ERROR,
  CHECKOUT_SHIPPING_ERROR,
  classifyCheckoutPlaceError,
  toSafeUserMessage,
} from '@/lib/shared/actionError';

/**
 * Chỉ coi đặt hàng OK khi tipjs đã accept — không điều hướng success khi Redis trả `processing`.
 * @param {any} result
 * @returns {{ ok: true, result: object } | { ok: false, error: string, errorKind: string }}
 */
function interpretPlaceOrderApiResult(result) {
  if (!result || typeof result !== 'object') {
    return { ok: false, error: CHECKOUT_PLACE_ERROR, errorKind: 'generic' };
  }

  if (result.status === 'processing') {
    const message = result.message
      || 'Đơn hàng của bạn đang được xử lý, vui lòng không gửi lại.';
    return {
      ok: false,
      error: message,
      errorKind: classifyCheckoutPlaceError(message),
    };
  }

  if (result.status && result.status !== 'success') {
    const message = result.message || CHECKOUT_PLACE_ERROR;
    return {
      ok: false,
      error: message,
      errorKind: classifyCheckoutPlaceError(message),
    };
  }

  return { ok: true, result };
}

const checkoutLineSchema = z.object({
  productId: z.string().min(1),
  skuId: z.string().min(1),
  shopId: z.preprocess(
    (value) => (value === '' || value == null ? undefined : value),
    z.string().min(1).optional(),
  ),
  quantity: z.coerce.number().int().min(1).max(99),
  price: z.coerce.number().min(0),
  sellingPrice: z.coerce.number().min(0).optional(),
  hasSystemVoucher: z.boolean().optional(),
});

const appliedVoucherSchema = z.object({
  code: z.string().min(1),
  discount: z.coerce.number().min(0).optional(),
}).optional().nullable();

const contactSchema = z.object({
  fullName: z.string().min(2),
  email: z.string().email(),
  phone: z.string().regex(/^0\d{9,10}$/),
});

const optionalCartIdSchema = z.preprocess(
  (value) => (value === '' || value == null ? undefined : value),
  z.string().min(1).optional(),
);

const reviewCheckoutSchema = z.object({
  cartId: optionalCartIdSchema,
  items: z.array(checkoutLineSchema).min(1).max(50),
  selectedSkuIds: z.array(z.string().min(1)).min(1),
  appliedVoucher: appliedVoucherSchema,
});

const guestReviewSchema = reviewCheckoutSchema.extend({
  contact: contactSchema,
});

const placeOrderSchema = reviewCheckoutSchema.extend({
  shipping: cartShippingSchema,
  paymentMethod: z.enum(['cod']).default('cod'),
  addressId: z.string().min(1).optional(),
});

/**
 * Ghi đè giá/shopId từ catalog live — không tin payload client (§IV, §XVII).
 *
 * @param {z.infer<typeof reviewCheckoutSchema>} data
 */
async function resolveCheckoutPricesFromServer(data) {
  const selectedSkuIds = new Set(data.selectedSkuIds);
  const selectedLines = data.items.filter((item) => selectedSkuIds.has(item.skuId));
  if (selectedLines.length === 0) {
    return data;
  }

  const stubItems = selectedLines.map((item) => ({
    productId: item.productId,
    skuId: item.skuId,
    shopId: item.shopId ?? '',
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
  const bySku = new Map(enriched.map((row) => [row.skuId, row]));

  return {
    ...data,
    items: data.items.map((item) => {
      if (!selectedSkuIds.has(item.skuId)) return item;
      const patch = bySku.get(item.skuId);
      if (!patch) return item;
      return {
        ...item,
        shopId: patch.shopId?.trim() ? patch.shopId : item.shopId,
        price: patch.price,
        sellingPrice: patch.sellingPrice,
        hasSystemVoucher: patch.hasSystemVoucher,
      };
    }),
  };
}

/**
 * @param {z.infer<typeof reviewCheckoutSchema>} data
 */
function buildShopOrderFromPayload(data) {
  const selectedSkuIds = new Set(data.selectedSkuIds);
  const shopId = data.items.find((item) => selectedSkuIds.has(item.skuId))?.shopId ?? '';
  if (!shopId) {
    return { error: 'Không xác định được cửa hàng' };
  }

  const miniItems = data.items.map((item) => ({
    productId: item.productId,
    skuId: item.skuId,
    shopId: item.shopId,
    quantity: item.quantity,
    price: item.price,
    sellingPrice: item.sellingPrice ?? item.price,
    hasSystemVoucher: Boolean(item.hasSystemVoucher),
  }));

  const shopOrder = buildShopOrderPayload({
    shopId,
    items: miniItems,
    selectedSkuIds,
    appliedVoucher: data.appliedVoucher,
  });

  if (shopOrder.item_products.length === 0) {
    return { error: 'Vui lòng chọn ít nhất một sản phẩm' };
  }

  return { shopId, shopOrder };
}

/**
 * Lấy cartId active từ tipjs.
 */
async function resolveCartId(explicitCartId) {
  if (explicitCartId) return explicitCartId;
  const cartRaw = await getUserCart();
  const cartId = cartRaw?._id ?? cartRaw?.id;
  return cartId ? String(cartId) : '';
}

/**
 * Thẩm định giá — user đã login.
 *
 * @param {z.infer<typeof reviewCheckoutSchema>} payload
 */
export async function reviewCheckoutAction(payload) {
  try {
    await requireUserSession('/cart');
  } catch (err) {
    const mapped = mapActionAuthError(err, CHECKOUT_REVIEW_ERROR);
    if (mapped) return mapped;
    throw err;
  }

  const parsed = reviewCheckoutSchema.safeParse(payload);
  if (!parsed.success) {
    return { error: 'Dữ liệu đơn hàng không hợp lệ' };
  }

  const cartId = await resolveCartId(parsed.data.cartId);
  if (!cartId) {
    return { error: 'Không tìm thấy giỏ hàng — vui lòng thử tải lại trang' };
  }

  const resolved = await resolveCheckoutPricesFromServer(parsed.data);
  const built = buildShopOrderFromPayload(resolved);
  if (built.error) return { error: built.error };

  try {
    const result = await reviewCheckout({
      cartId,
      shop_order_ids: [built.shopOrder],
      userAdress: {},
    });

    const checkoutOrder = result?.checkoutOrder ?? null;
    const availability = mapCheckoutAvailability(result?.availability);
    return {
      success: true,
      checkoutOrder,
      cartId,
      availability,
    };
  } catch (err) {
    const mapped = mapActionAuthError(err, CHECKOUT_REVIEW_ERROR);
    if (mapped) return mapped;
    return { error: toSafeUserMessage(err, CHECKOUT_REVIEW_ERROR) };
  }
}

/**
 * Thẩm định giá guest — không cần login.
 *
 * @param {z.infer<typeof guestReviewSchema>} payload
 */
export async function guestReviewCheckoutAction(payload) {
  const parsed = guestReviewSchema.safeParse(payload);
  if (!parsed.success) {
    return { error: 'Vui lòng điền đầy đủ thông tin giao hàng' };
  }

  const enriched = await resolveCheckoutPricesFromServer(parsed.data);
  const built = buildShopOrderFromPayload(enriched);
  if (built.error) return { error: built.error };

  try {
    const result = await guestReviewCheckout({
      contact: parsed.data.contact,
      shop_order_ids: [built.shopOrder],
      userAdress: {},
    });

    return {
      success: true,
      checkoutOrder: result?.checkoutOrder ?? null,
      cartId: result?.cartId ?? '',
      userId: result?.userId ?? '',
      availability: mapCheckoutAvailability(result?.availability),
    };
  } catch (err) {
    return { error: toSafeUserMessage(err, CHECKOUT_REVIEW_ERROR) };
  }
}

/**
 * Kiểm tra tồn kho nguyên liệu — guest hoặc user chưa đủ contact.
 * Không cần login / email / SĐT.
 *
 * @param {z.infer<typeof reviewCheckoutSchema>} payload
 */
export async function reviewCartAvailabilityAction(payload) {
  const parsed = reviewCheckoutSchema.safeParse(payload);
  if (!parsed.success) {
    return { error: 'Dữ liệu giỏ hàng không hợp lệ' };
  }

  const enriched = await resolveCheckoutPricesFromServer(parsed.data);
  const built = buildShopOrderFromPayload(enriched);
  if (built.error) return { error: built.error };

  try {
    const result = await reviewCartAvailability({
      shop_order_ids: [{
        shopId: built.shopId,
        item_products: built.shopOrder.item_products,
      }],
    });

    return {
      success: true,
      availability: mapCheckoutAvailability(result?.availability),
    };
  } catch (err) {
    return { error: toSafeUserMessage(err, CHECKOUT_REVIEW_ERROR) };
  }
}

/**
 * Đặt hàng — user đã login.
 *
 * @param {z.infer<typeof placeOrderSchema>} payload
 */
export async function placeOrderAction(payload) {
  try {
    await requireUserSession('/cart');
  } catch (err) {
    const mapped = mapActionAuthError(err, CHECKOUT_PLACE_ERROR);
    if (mapped) return mapped;
    throw err;
  }

  const parsed = placeOrderSchema.safeParse(payload);
  if (!parsed.success) {
    return resolvePlaceOrderValidationError(parsed.error);
  }

  const cartId = await resolveCartId(parsed.data.cartId);
  if (!cartId) {
    return { error: 'Không tìm thấy giỏ hàng — vui lòng thử tải lại trang' };
  }

  const resolved = await resolveCheckoutPricesFromServer(parsed.data);
  const built = buildShopOrderFromPayload(resolved);
  if (built.error) return { error: built.error };

  try {
    const result = await placeCheckoutOrder({
      cartId,
      shop_order_ids: [built.shopOrder],
      userAdress: mapShippingFormToApi(parsed.data.shipping),
      userPayment: mapPaymentMethodToApi(parsed.data.paymentMethod),
      shippingForm: mapShippingFormForPersistence(parsed.data.shipping),
      ...(parsed.data.addressId ? { addressId: parsed.data.addressId } : {}),
    });

    const interpreted = interpretPlaceOrderApiResult(result);
    if (!interpreted.ok) {
      return {
        error: interpreted.error,
        errorKind: interpreted.errorKind,
      };
    }

    // Consumer RabbitMQ xóa giỏ async — xóa ngay các SKU đã đặt để Soft Nav vào /cart không còn SP cũ.
    const orderedLines = built.shopOrder.item_products ?? [];
    await Promise.allSettled(
      orderedLines.map((line) => updateCartItem({
        productId: line.productId,
        sku_id: line.sku_id,
        shopId: built.shopId,
        quantity: 0,
        old_quantity: line.quantity,
      })),
    );

    revalidateTag('cart', 'max');
    revalidatePath('/cart');

    return {
      success: true,
      message: interpreted.result?.message ?? 'Đơn hàng của bạn đã được tiếp nhận và đang được xử lý!',
      checkoutOrder: interpreted.result?.checkoutOrder ?? null,
      cartId,
    };
  } catch (err) {
    const mapped = mapActionAuthError(err, CHECKOUT_PLACE_ERROR);
    if (mapped) return mapped;
    const message = toSafeUserMessage(err, CHECKOUT_PLACE_ERROR);
    return {
      error: message,
      errorKind: classifyCheckoutPlaceError(message),
    };
  }
}

/**
 * @param {import('zod').ZodError} error
 */
function resolvePlaceOrderValidationError(error) {
  const flat = error.flatten().fieldErrors;
  if (flat.items || flat.selectedSkuIds || flat.cartId) {
    return { error: CHECKOUT_CART_CHANGED_ERROR };
  }

  return {
    error: CHECKOUT_SHIPPING_ERROR,
    fieldErrors: flattenShippingFieldErrors(error),
  };
}

/**
 * @param {import('zod').ZodError} error
 * @returns {Record<string, string>}
 */
function flattenShippingFieldErrors(error) {
  const flat = error.flatten().fieldErrors;
  const shippingErrors = flat.shipping;
  if (shippingErrors && typeof shippingErrors === 'object' && !Array.isArray(shippingErrors)) {
    return Object.fromEntries(
      Object.entries(shippingErrors).map(([key, messages]) => [
        key,
        Array.isArray(messages) ? messages[0] : String(messages),
      ]),
    );
  }
  return {};
}

/**
 * Đặt hàng guest — không cần login.
 *
 * @param {z.infer<typeof placeOrderSchema>} payload
 */
export async function guestPlaceOrderAction(payload) {
  const parsed = placeOrderSchema.safeParse(payload);
  if (!parsed.success) {
    return resolvePlaceOrderValidationError(parsed.error);
  }

  const contact = mapContactFromShipping(parsed.data.shipping);
  const enriched = await resolveCheckoutPricesFromServer(parsed.data);
  const built = buildShopOrderFromPayload(enriched);
  if (built.error) return { error: built.error };

  try {
    const result = await guestPlaceCheckoutOrder({
      contact,
      shop_order_ids: [built.shopOrder],
      userAdress: mapShippingFormToApi(parsed.data.shipping),
      userPayment: mapPaymentMethodToApi(parsed.data.paymentMethod),
      shippingForm: mapShippingFormForPersistence(parsed.data.shipping),
    });

    const interpreted = interpretPlaceOrderApiResult(result);
    if (!interpreted.ok) {
      return {
        error: interpreted.error,
        errorKind: interpreted.errorKind,
      };
    }

    return {
      success: true,
      message: interpreted.result?.message ?? 'Đơn hàng của bạn đã được tiếp nhận và đang được xử lý!',
      checkoutOrder: interpreted.result?.checkoutOrder ?? null,
      cartId: interpreted.result?.cartId ?? '',
      isNewCheckoutUser: Boolean(interpreted.result?.isNewCheckoutUser),
    };
  } catch (err) {
    const message = toSafeUserMessage(err, CHECKOUT_PLACE_ERROR);
    return {
      error: message,
      errorKind: classifyCheckoutPlaceError(message),
    };
  }
}
