'use client';

import { useMemo, useSyncExternalStore } from 'react';
import {
  getGuestCartSnapshotKey,
  getGuestCartSummary,
  subscribeGuestCart,
} from '@/lib/cart/guestCart';
import { summarizeCartItems } from '@/lib/mappers/cart';

const EMPTY_GUEST_CART = summarizeCartItems([]);

function getGuestCartSnapshot() {
  return getGuestCartSnapshotKey();
}

function getServerGuestCartSnapshot() {
  return '';
}

/**
 * Nguồn đọc giỏ guest chuẩn cho Client Components.
 * Dùng `useSyncExternalStore` để ổn định Soft Nav, reload và cross-tab.
 */
export function useGuestCartSummary() {
  const snapshotKey = useSyncExternalStore(
    subscribeGuestCart,
    getGuestCartSnapshot,
    getServerGuestCartSnapshot,
  );

  return useMemo(() => {
    if (typeof window === 'undefined') return EMPTY_GUEST_CART;
    if (snapshotKey === '') return EMPTY_GUEST_CART;
    return getGuestCartSummary();
  }, [snapshotKey]);
}
