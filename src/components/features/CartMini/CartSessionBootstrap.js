'use client';

import { useEffect } from 'react';
import { handleActionAuthResponse } from '@/lib/auth/navigateSessionClear';
import { writeCartUiSummary } from '@/lib/cart/cartOwnership';
import { clearGuestCart } from '@/lib/cart/guestCart';
import { syncCartWithLivePrices, shouldSkipServerCartSync } from '@/lib/cart/syncCartPrices';
import { isCartMutationActive } from '@/lib/cart/cartMutationGuard';
import { getLoginCartSyncPromise } from '@/lib/cart/loginCartSync';
import { useGuestCartSummary } from '@/hooks/useGuestCartSummary';
import { useCartUiStore } from '@/stores/useCartUiStore';
import { useSessionStore } from '@/stores/useSessionStore';

/**
 * Hydrate badge + giỏ khi load trang — guest: localStorage · user: API.
 * Zustand chỉ mirror kết quả sync (cartOwnership).
 *
 * Chỉ clear guest LS khi user login VÀ server cart đã có dữ liệu
 * (tránh cookie lệch / cart rỗng xóa nhầm SP guest).
 */
export default function CartSessionBootstrap() {
  const sessionResolved = useSessionStore((s) => s.sessionResolved);
  const isLoggedIn = useSessionStore((s) => s.isLoggedIn);
  const getItemMetaBySku = useCartUiStore((s) => s.getItemMetaBySku);
  const guestCartSummary = useGuestCartSummary();

  useEffect(() => {
    if (!sessionResolved) return undefined;

    if (shouldSkipServerCartSync(isLoggedIn)) {
      return undefined;
    }

    let cancelled = false;

    const loginSync = getLoginCartSyncPromise();
    const syncPromise = loginSync ?? syncCartWithLivePrices(getItemMetaBySku);

    syncPromise.then((result) => {
      if (cancelled) return;
      if (isCartMutationActive()) return;
      if (handleActionAuthResponse(result)) return;

      const resultItems = result.items ?? [];
      const storeItems = useCartUiStore.getState().cartItems ?? [];
      if (
        result.isLoggedIn
        && resultItems.length === 0
        && storeItems.length > 0
      ) {
        return;
      }

      if (result.isLoggedIn && resultItems.length > 0) {
        clearGuestCart();
      }

      writeCartUiSummary({
        items: resultItems,
        subtotal: result.subtotal ?? 0,
        lineCount: result.lineCount ?? 0,
        totalQuantity: result.totalQuantity ?? 0,
      });
    });

    return () => {
      cancelled = true;
    };
  }, [sessionResolved, isLoggedIn, getItemMetaBySku]);

  useEffect(() => {
    if (isLoggedIn) return;

    writeCartUiSummary({
      items: guestCartSummary.items,
      subtotal: guestCartSummary.subtotal,
      lineCount: guestCartSummary.lineCount,
      totalQuantity: guestCartSummary.totalQuantity,
    });
  }, [guestCartSummary, isLoggedIn]);

  return null;
}
