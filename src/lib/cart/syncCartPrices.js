'use client';

import { getCartSummaryAction, refreshGuestCartLinesAction } from '@/lib/actions/cart';
import { applyGuestCartLinePrices, getGuestCartSummary } from '@/lib/cart/guestCart';
import { registerLoginCartSync } from '@/lib/cart/loginCartSync';

/** @type {Promise<Record<string, unknown>> | null} */
let cartSyncInFlight = null;

/**
 * @typedef {import('@/lib/mappers/cart').CartItemMeta} CartItemMeta
 */

/**
 * @param {Record<string, CartItemMeta>} metaBySku
 */
async function runCartSync(metaBySku) {
  const session = await getCartSummaryAction(metaBySku);

  if (session.sessionInvalid) {
    return session;
  }

  if (session.isLoggedIn) {
    return session;
  }

  const guestSummary = getGuestCartSummary();
  if (!guestSummary.items.length) {
    return { isLoggedIn: false, ...guestSummary };
  }

  const refreshed = await refreshGuestCartLinesAction(
    guestSummary.items.map((item) => ({
      productId: item.productId,
      skuId: item.skuId,
      quantity: item.quantity,
    })),
  );

  if (refreshed.items?.length) {
    applyGuestCartLinePrices(refreshed.items);
  }

  const guest = getGuestCartSummary();
  if (!refreshed.items?.length) {
    return { isLoggedIn: false, ...guest };
  }

  const patchBySku = new Map(refreshed.items.map((row) => [row.skuId, row]));
  const items = guest.items.map((item) => {
    const patch = patchBySku.get(item.skuId);
    if (!patch) return item;
    return {
      ...item,
      shopId: patch.shopId?.trim() ? String(patch.shopId) : item.shopId,
      price: Number(patch.price ?? item.price),
      originalPrice: patch.originalPrice != null ? Number(patch.originalPrice) : item.originalPrice,
      sellingPrice: patch.sellingPrice,
      hasSystemVoucher: patch.hasSystemVoucher,
    };
  });

  return {
    isLoggedIn: false,
    ...guest,
    items,
    subtotal: items.reduce((sum, item) => sum + item.price * item.quantity, 0),
  };
}

/**
 * Tải giỏ + đồng bộ giá live (voucher có thể đổi sau khi thêm vào giỏ).
 * Gộp request song song (bootstrap + popover) thành một in-flight.
 *
 * @param {() => Record<string, CartItemMeta>} getItemMetaBySku
 * @param {{ force?: boolean, loginTransition?: boolean }} [options]
 *   — `force` sau login: bỏ dedupe guest sync cũ
 *   — `loginTransition`: đăng ký promise để bootstrap/cart page join (1 POST)
 */
export async function syncCartWithLivePrices(getItemMetaBySku, { force = false, loginTransition = false } = {}) {
  if (!force && cartSyncInFlight) {
    return cartSyncInFlight;
  }

  const metaBySku = getItemMetaBySku();
  const promise = runCartSync(metaBySku).finally(() => {
    cartSyncInFlight = null;
  });

  cartSyncInFlight = promise;

  if (loginTransition) {
    registerLoginCartSync(promise);
  }

  return promise;
}

/**
 * Guest rỗng — không cần POST Server Action.
 *
 * @param {boolean} isLoggedIn
 * @returns {boolean}
 */
export function shouldSkipServerCartSync(isLoggedIn) {
  if (isLoggedIn) return false;
  return getGuestCartSummary().items.length === 0;
}
