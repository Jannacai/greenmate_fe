'use client';

import { useSessionStore } from '@/stores/useSessionStore';
import { addGuestCartLine } from '@/lib/cart/guestCart';
import { addToCartPayloadAction } from '@/lib/actions/cart';
import { useCartUiStore } from '@/stores/useCartUiStore';

/**
 * @returns {boolean}
 */
function isClientSessionLoggedIn() {
  return Boolean(useSessionStore.getState().isLoggedIn);
}

/**
 * Thêm vào giỏ — guest: localStorage · user: Server Action + API.
 *
 * @param {Parameters<typeof addToCartPayloadAction>[0]} payload
 */
export async function addToCartFromPdp(payload) {
  if (!isClientSessionLoggedIn()) {
    const display = payload.display ?? {};
    const summary = addGuestCartLine({
      productId: payload.productId,
      skuId: payload.sku_id,
      shopId: payload.shopId,
      quantity: payload.quantity,
      name: display.name ?? 'Sản phẩm',
      variantLabel: display.variantLabel ?? '',
      image: display.image ?? '',
      price: Number(display.price ?? 0),
      originalPrice: display.originalPrice ?? null,
      productSlug: display.productSlug ?? '',
      productCategorySlug: display.productCategorySlug ?? '',
      href: display.href ?? '',
    });

    if (summary.error) {
      return { error: summary.error };
    }

    if (display.image || display.variantLabel || display.productSlug) {
      useCartUiStore.getState().setItemMeta(payload.sku_id, {
        image: display.image,
        variantLabel: display.variantLabel,
        originalPrice: display.originalPrice,
        productSlug: display.productSlug,
        productCategorySlug: display.productCategorySlug,
        href: display.href,
      });
    }

    return {
      success: true,
      isGuest: true,
      ...summary,
      added: display,
    };
  }

  return addToCartPayloadAction(payload);
}

/**
 * Xóa dòng giỏ — guest: local · user: Server Action.
 *
 * @param {import('@/lib/mappers/cart').CartMiniItem} item
 */
export async function removeCartLineFromClient(item) {
  if (!isClientSessionLoggedIn()) {
    const { removeGuestCartLine } = await import('@/lib/cart/guestCart');
    const summary = removeGuestCartLine(item.skuId);
    return { success: true, isGuest: true, ...summary };
  }

  const { removeCartLineAction } = await import('@/lib/actions/cart');
  return removeCartLineAction({
    productId: item.productId,
    sku_id: item.skuId,
    shopId: item.shopId,
  });
}

/**
 * Đổi biến thể dòng giỏ — guest: localStorage · user: Server Action.
 *
 * @param {import('@/lib/mappers/cart').CartMiniItem} item
 * @param {string} newSkuId
 */
export async function swapCartLineVariantFromClient(item, newSkuId) {
  if (newSkuId === item.skuId) {
    return { success: true };
  }

  if (!isClientSessionLoggedIn()) {
    const picker = await import('@/lib/actions/cart').then((m) => m.getCartLineVariantPickerAction({
      productId: item.productId,
      skuId: item.skuId,
    }));

    const newSku = picker.skus?.find((row) => row._id === newSkuId);
    const variantLabel = newSku?.sku_tier_idx?.length && picker.variations?.length
      ? picker.variations
        .map((variation, idx) => variation.options?.[newSku.sku_tier_idx[idx]])
        .filter(Boolean)
        .join(' / ')
      : (item.variantLabel ?? '');

    const { swapGuestCartLineVariant } = await import('@/lib/cart/guestCart');

    const summary = swapGuestCartLineVariant(item.skuId, {
      productId: item.productId,
      skuId: newSkuId,
      shopId: picker.shopId || item.shopId,
      name: picker.name || item.name,
      variantLabel,
      image: newSku?.image || item.image || '',
      price: item.price,
      originalPrice: item.originalPrice,
      productSlug: picker.productSlug ?? '',
      productCategorySlug: picker.productCategorySlug ?? '',
      href: item.href ?? '',
    });

    if (summary.error) {
      return { error: summary.error };
    }

    useCartUiStore.getState().setItemMeta(newSkuId, {
      image: newSku?.image || item.image,
      variantLabel,
      originalPrice: item.originalPrice,
      productSlug: picker.productSlug,
      productCategorySlug: picker.productCategorySlug,
      href: item.href,
    });

    return { success: true, isGuest: true, ...summary };
  }

  const { swapCartLineVariantAction } = await import('@/lib/actions/cart');
  return swapCartLineVariantAction({
    productId: item.productId,
    oldSkuId: item.skuId,
    newSkuId,
    shopId: item.shopId,
    quantity: item.quantity,
    old_quantity: item.quantity,
  });
}

/**
 * Cập nhật số lượng — guest: local · user: API.
 *
 * @param {import('@/lib/mappers/cart').CartMiniItem} item
 * @param {number} quantity
 */
export async function updateCartQuantityFromClient(item, quantity) {
  if (!isClientSessionLoggedIn()) {
    const { updateGuestCartQuantity } = await import('@/lib/cart/guestCart');
    const summary = updateGuestCartQuantity(item.skuId, quantity);
    if (summary.error) {
      return { error: summary.error };
    }
    return { success: true, isGuest: true, ...summary };
  }

  const { updateCartQuantityAction } = await import('@/lib/actions/cart');
  return updateCartQuantityAction({
    productId: item.productId,
    sku_id: item.skuId,
    shopId: item.shopId,
    quantity,
    old_quantity: item.quantity,
  });
}
