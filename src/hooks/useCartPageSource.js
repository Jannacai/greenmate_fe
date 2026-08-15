'use client';

import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  useTransition,
} from 'react';
import {
  removeCartLineFromClient,
  swapCartLineVariantFromClient,
  updateCartQuantityFromClient,
} from '@/lib/cart/addToCartClient';
import { handleActionAuthResponse } from '@/lib/auth/navigateSessionClear';
import { clearCartUiSummary, writeCartUiSummary } from '@/lib/cart/cartOwnership';
import {
  beginCartMutation,
  endCartMutation,
} from '@/lib/cart/cartMutationGuard';
import { clearGuestCart } from '@/lib/cart/guestCart';
import { syncCartWithLivePrices, shouldSkipServerCartSync } from '@/lib/cart/syncCartPrices';
import { getLoginCartSyncPromise } from '@/lib/cart/loginCartSync';
import {
  getDefaultSelectedSkuIds,
  mergeCartItemsPreservingOrder,
} from '@/lib/cart/cartPageUtils';
import { useGuestCartSummary } from '@/hooks/useGuestCartSummary';
import { useCartUiStore } from '@/stores/useCartUiStore';
import { useSessionStore } from '@/stores/useSessionStore';

const CART_SELECTED_SKUS_KEY = 'greenmate_cart_selected_skus';
/** Debounce sync qty lên server — giống e-commerce (optimistic UI, 1 request sau khi dừng ấn). */
const QTY_SYNC_DEBOUNCE_MS = 450;

/**
 * Chặn ghi đè giỏ bằng `[]` khi response lệch auth (race guest / session).
 * Giỏ trống hợp lệ (xóa SP cuối) PHẢI được phép — không reject mọi empty khi logged-in.
 *
 * @param {number} prevCount
 * @param {unknown[]} nextItems
 * @param {{ isLoggedIn?: boolean, isGuest?: boolean, sessionInvalid?: string, allowEmpty?: boolean, lineRemoved?: boolean }} [meta]
 * @returns {boolean}
 */
function shouldRejectEmptyCartWipe(prevCount, nextItems, meta = {}) {
  if (prevCount === 0 || nextItems.length > 0) return false;
  if (meta.sessionInvalid || meta.allowEmpty || meta.lineRemoved) return false;

  const sessionLoggedIn = Boolean(useSessionStore.getState().isLoggedIn);
  // Chỉ reject khi path auth sai: guest/empty-as-guest trong khi phiên vẫn login.
  if (sessionLoggedIn && (meta.isGuest || meta.isLoggedIn === false)) return true;

  return false;
}

function readSessionJson(key) {
  if (typeof window === 'undefined') return null;
  try {
    const raw = window.sessionStorage.getItem(key);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

function readInitialSelectedSkuIds() {
  const savedSkus = readSessionJson(CART_SELECTED_SKUS_KEY);
  if (Array.isArray(savedSkus) && savedSkus.length > 0) {
    return new Set(savedSkus.map(String));
  }
  return new Set();
}

/**
 * Source of truth + mutations cho trang cart.
 * Guest đọc từ guestCart external store; user đọc từ tipjs `/cart`.
 *
 * @param {{ hydrated: boolean, pathname: string | null }} params
 */
export function useCartPageSource({ hydrated, pathname }) {
  const storeLoggedIn = useSessionStore((s) => s.isLoggedIn);
  const guestCartSummary = useGuestCartSummary();

  const [items, setItems] = useState([]);
  const [cartId, setCartId] = useState('');
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [hasResolvedOnce, setHasResolvedOnce] = useState(false);
  const [selectedSkuIds, setSelectedSkuIds] = useState(() => {
    if (typeof window === 'undefined') return new Set();
    return readInitialSelectedSkuIds();
  });
  const [cartActionError, setCartActionError] = useState('');
  const [isMutating, startMutate] = useTransition();
  const [isQtySyncPending, setIsQtySyncPending] = useState(false);

  const syncGenRef = useRef(0);
  const prevStoreLoggedInRef = useRef(null);
  const isLoadingRef = useRef(true);
  const isMutatingRef = useRef(false);
  const itemsRef = useRef([]);
  const isLoggedInRef = useRef(false);
  const cartIdRef = useRef('');
  const mutationQueueRef = useRef(Promise.resolve());
  /** @type {React.MutableRefObject<Map<string, { timer: ReturnType<typeof setTimeout>, quantity: number }>>} */
  const qtyDebounceRef = useRef(new Map());

  useEffect(() => {
    isLoadingRef.current = isLoading;
    isMutatingRef.current = isMutating || isQtySyncPending;
    itemsRef.current = items;
    isLoggedInRef.current = isLoggedIn;
    cartIdRef.current = cartId;
  }, [cartId, isLoading, isMutating, isQtySyncPending, isLoggedIn, items]);

  const applyCartResult = useCallback((result, swap = {}) => {
    if (result?.sessionInvalid && isMutatingRef.current) {
      setCartActionError('Đang cập nhật giỏ hàng — vui lòng thử lại sau vài giây');
      return;
    }

    if (handleActionAuthResponse(result)) return;

    if (result?.error) {
      if (typeof result.isLoggedIn === 'boolean') {
        setIsLoggedIn(result.isLoggedIn);
      }
      return;
    }

    const nextItems = result.items ?? [];
    const prevCount = itemsRef.current.length;
    const sessionLoggedIn = Boolean(useSessionStore.getState().isLoggedIn);

    if (shouldRejectEmptyCartWipe(prevCount, nextItems, result)) {
      setCartActionError('Không thể đồng bộ giỏ hàng — vui lòng thử lại');
      return;
    }

    // Sync trả guest/empty im lặng trong khi phiên login + giỏ local còn SP — không ghi đè UI.
    if (
      prevCount > 0
      && nextItems.length === 0
      && !result.sessionInvalid
      && result.isLoggedIn === false
      && (sessionLoggedIn || isLoggedInRef.current)
    ) {
      setCartActionError('Không thể đồng bộ giỏ hàng — vui lòng thử lại');
      return;
    }

    setCartId(result.cartId ?? '');
    setIsLoggedIn(Boolean(result.isLoggedIn));

    let merged = [];
    setItems((prev) => {
      merged = swap.replacedSkuId
        ? mergeCartItemsPreservingOrder(prev, nextItems, swap)
        : nextItems;
      return merged;
    });

    writeCartUiSummary({
      items: merged,
      lineCount: result.lineCount ?? merged.length,
      subtotal: result.subtotal ?? merged.reduce((sum, row) => sum + row.price * row.quantity, 0),
      totalQuantity: result.totalQuantity ?? merged.reduce((sum, row) => sum + row.quantity, 0),
    });

    setSelectedSkuIds((selectedPrev) => {
      const valid = new Set(merged.map((row) => row.skuId));
      const next = new Set();
      selectedPrev.forEach((id) => {
        const mappedId = swap.replacedSkuId && id === swap.replacedSkuId
          ? swap.newSkuId
          : id;
        if (mappedId && valid.has(mappedId)) next.add(mappedId);
      });
      if (next.size === 0 && merged.length) {
        return getDefaultSelectedSkuIds(merged);
      }
      return next;
    });
  }, []);

  const syncCart = useCallback(async (showLoading = false, { force = false } = {}) => {
    if (!force && isMutatingRef.current) {
      return;
    }

    if (shouldSkipServerCartSync(useSessionStore.getState().isLoggedIn)) {
      setHasResolvedOnce(true);
      setIsLoading(false);
      return;
    }

    const gen = ++syncGenRef.current;
    if (showLoading) setIsLoading(true);

    try {
      const loginSync = getLoginCartSyncPromise();
      const result = await (loginSync ?? syncCartWithLivePrices(
        () => useCartUiStore.getState().getItemMetaBySku(),
        { force },
      ));
      if (gen !== syncGenRef.current) return;
      applyCartResult(result);
    } catch {
      if (gen === syncGenRef.current) {
        setCartActionError('Không thể tải giỏ hàng');
      }
    } finally {
      if (gen === syncGenRef.current) {
        setIsLoading(false);
        setHasResolvedOnce(true);
      }
    }
  }, [applyCartResult]);

  const runSerializedMutation = useCallback((task) => {
    beginCartMutation();
    const wrapped = async () => {
      try {
        await task();
      } finally {
        endCartMutation();
      }
    };
    const queued = mutationQueueRef.current.then(wrapped);
    mutationQueueRef.current = queued.catch(() => {});
    startMutate(() => queued);
  }, []);

  /** Hydrate từ store/LS sau mount — tránh SSR ≠ client (hydration mismatch). */
  useEffect(() => {
    if (!hydrated) return;

    const savedSkus = readInitialSelectedSkuIds();
    if (savedSkus.size > 0) {
      setSelectedSkuIds(savedSkus);
    }

    const storeItems = useCartUiStore.getState().cartItems ?? [];
    const sessionLoggedIn = Boolean(useSessionStore.getState().isLoggedIn);

    if (storeItems.length > 0) {
      setItems(storeItems);
      setIsLoggedIn(sessionLoggedIn);
      setHasResolvedOnce(true);

      // User login: mirror Zustand không có cartId — vẫn phải sync server trước review checkout.
      if (sessionLoggedIn && pathname?.startsWith('/cart') && !shouldSkipServerCartSync(true)) {
        syncCart(false);
        return;
      }

      // Guest /cart: refresh giá live trước review — tránh fingerprint giá đổi sau availability.
      if (!sessionLoggedIn && pathname?.startsWith('/cart') && !shouldSkipServerCartSync(false)) {
        syncCart(true);
        return;
      }

      setIsLoading(false);
    }
  }, [hydrated, pathname, syncCart]);

  useEffect(() => {
    if (!hydrated) return undefined;
    if (!pathname?.startsWith('/cart')) return undefined;
    if (isMutatingRef.current) return undefined;

    const authChanged = prevStoreLoggedInRef.current !== null
      && prevStoreLoggedInRef.current !== storeLoggedIn;

    prevStoreLoggedInRef.current = storeLoggedIn;

    let cancelled = false;
    queueMicrotask(() => {
      if (cancelled || isMutatingRef.current) return;

      if (authChanged) {
        setItems([]);
        setCartId('');
        setIsLoggedIn(storeLoggedIn);
        setIsLoading(storeLoggedIn);
        // Giữ tick chọn từ sessionStorage — applyCartResult sẽ lọc SKU hợp lệ sau sync.
        const savedSkus = readInitialSelectedSkuIds();
        if (savedSkus.size > 0) {
          setSelectedSkuIds(savedSkus);
        }
      } else if (!storeLoggedIn && guestCartSummary.items.length) {
        setItems(guestCartSummary.items);
        writeCartUiSummary({
          items: guestCartSummary.items,
          lineCount: guestCartSummary.lineCount,
          subtotal: guestCartSummary.subtotal,
          totalQuantity: guestCartSummary.totalQuantity,
        });
        setHasResolvedOnce(true);
        if (!pathname?.startsWith('/cart') || shouldSkipServerCartSync(false)) {
          setIsLoading(false);
        }
      }

      const hasItems = (useCartUiStore.getState().cartItems ?? []).length > 0
        || itemsRef.current.length > 0
        || (!storeLoggedIn && guestCartSummary.items.length > 0);
      const needsGuestPriceSync = !storeLoggedIn
        && pathname?.startsWith('/cart')
        && guestCartSummary.items.length > 0;
      const needsSync = authChanged
        || (!hasItems && storeLoggedIn)
        || needsGuestPriceSync;

      if (needsSync && !shouldSkipServerCartSync(storeLoggedIn)) {
        syncCart(authChanged || !hasItems || needsGuestPriceSync);
      } else if (needsSync) {
        setHasResolvedOnce(true);
        setIsLoading(false);
      }
    });

    return () => {
      cancelled = true;
    };
  }, [guestCartSummary, hydrated, pathname, storeLoggedIn, syncCart]);

  useEffect(() => {
    if (!hydrated) return;
    if (storeLoggedIn) return;
    if (!pathname?.startsWith('/cart')) return;
    if (isMutatingRef.current) return;

    queueMicrotask(() => {
      if (isMutatingRef.current) return;

      if (guestCartSummary.items.length) {
        setItems(guestCartSummary.items);
        writeCartUiSummary({
          items: guestCartSummary.items,
          lineCount: guestCartSummary.lineCount,
          subtotal: guestCartSummary.subtotal,
          totalQuantity: guestCartSummary.totalQuantity,
        });
      } else if (itemsRef.current.length === 0) {
        setItems([]);
        writeCartUiSummary({
          items: [],
          lineCount: 0,
          subtotal: 0,
          totalQuantity: 0,
        });
      }
    });
  }, [guestCartSummary, hydrated, pathname, storeLoggedIn]);

  useEffect(() => {
    const onVisible = () => {
      if (document.visibilityState === 'visible' && pathname?.startsWith('/cart')) {
        syncCart(false);
      }
    };
    document.addEventListener('visibilitychange', onVisible);
    return () => document.removeEventListener('visibilitychange', onVisible);
  }, [pathname, syncCart]);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    try {
      window.sessionStorage.setItem(
        CART_SELECTED_SKUS_KEY,
        JSON.stringify([...selectedSkuIds]),
      );
    } catch {
      // ignore
    }
  }, [selectedSkuIds]);

  const allSelected = items.length > 0 && selectedSkuIds.size === items.length;

  const toggleSelectAll = useCallback(() => {
    if (allSelected) {
      setSelectedSkuIds(new Set());
    } else {
      setSelectedSkuIds(getDefaultSelectedSkuIds(items));
    }
  }, [allSelected, items]);

  const toggleSelectItem = useCallback((skuId) => {
    setSelectedSkuIds((prev) => {
      const next = new Set(prev);
      if (next.has(skuId)) next.delete(skuId);
      else next.add(skuId);
      return next;
    });
  }, []);

  const applyQuantitySyncResult = useCallback((result) => {
    if (!result?.quantitySynced || !result.skuId) return;

    setCartActionError('');

    let patched = [];
    setItems((prev) => {
      patched = prev.map((row) => (
        row.skuId === result.skuId
          ? { ...row, quantity: Number(result.quantity ?? row.quantity) }
          : row
      ));
      return patched;
    });

    writeCartUiSummary({
      items: patched,
      lineCount: patched.length,
      subtotal: patched.reduce((sum, row) => sum + row.price * row.quantity, 0),
      totalQuantity: patched.reduce((sum, row) => sum + row.quantity, 0),
    });
  }, []);

  const applyLineRemoveResult = useCallback((result) => {
    if (!result?.lineRemoved || !result.skuId) return;

    setCartActionError('');

    let patched = [];
    setItems((prev) => {
      patched = prev.filter((row) => row.skuId !== result.skuId);
      return patched;
    });

    writeCartUiSummary({
      items: patched,
      lineCount: patched.length,
      subtotal: patched.reduce((sum, row) => sum + row.price * row.quantity, 0),
      totalQuantity: patched.reduce((sum, row) => sum + row.quantity, 0),
    });

    setSelectedSkuIds((selectedPrev) => {
      const next = new Set(selectedPrev);
      next.delete(result.skuId);
      if (next.size === 0 && patched.length) {
        return getDefaultSelectedSkuIds(patched);
      }
      return next;
    });
  }, []);

  const applySummary = useCallback((summary, swap = {}, { allowEmpty = false } = {}) => {
    if (summary?.error) return;

    if (summary?.quantitySynced) {
      applyQuantitySyncResult(summary);
      return;
    }

    if (summary?.lineRemoved) {
      applyLineRemoveResult(summary);
      return;
    }

    if (summary?.sessionInvalid && isMutatingRef.current) {
      setCartActionError('Đang cập nhật giỏ hàng — vui lòng thử lại sau vài giây');
      return;
    }

    if (handleActionAuthResponse(summary)) return;

    const nextItems = summary.items ?? [];
    const prevCount = itemsRef.current.length;

    if (!allowEmpty && shouldRejectEmptyCartWipe(prevCount, nextItems, {
      ...summary,
      allowEmpty,
    })) {
      setCartActionError('Không thể cập nhật giỏ hàng — vui lòng thử lại');
      return;
    }

    let merged = [];
    setItems((prev) => {
      merged = swap.replacedSkuId
        ? mergeCartItemsPreservingOrder(prev, nextItems, swap)
        : nextItems;
      return merged;
    });

    writeCartUiSummary({
      items: merged,
      lineCount: summary.lineCount ?? merged.length,
      subtotal: summary.subtotal ?? merged.reduce((sum, row) => sum + row.price * row.quantity, 0),
      totalQuantity: summary.totalQuantity ?? merged.reduce((sum, row) => sum + row.quantity, 0),
    });

    setSelectedSkuIds((selectedPrev) => {
      const valid = new Set(merged.map((row) => row.skuId));
      const next = new Set();
      selectedPrev.forEach((id) => {
        const mappedId = swap.replacedSkuId && id === swap.replacedSkuId
          ? swap.newSkuId
          : id;
        if (mappedId && valid.has(mappedId)) next.add(mappedId);
      });
      if (next.size === 0 && merged.length) {
        return getDefaultSelectedSkuIds(merged);
      }
      return next;
    });

    if (summary.cartId) {
      setCartId(summary.cartId);
    }
  }, [applyLineRemoveResult, applyQuantitySyncResult]);

  const refreshQtySyncPending = useCallback(() => {
    setIsQtySyncPending(qtyDebounceRef.current.size > 0);
  }, []);

  const handleQuantityChange = useCallback((item, quantity) => {
    setCartActionError('');
    setIsQtySyncPending(true);

    let nextItems = [];
    setItems((prev) => {
      nextItems = prev.map((row) => (
        row.skuId === item.skuId ? { ...row, quantity } : row
      ));
      return nextItems;
    });

    writeCartUiSummary({
      items: nextItems,
      lineCount: nextItems.length,
      subtotal: nextItems.reduce((sum, row) => sum + row.price * row.quantity, 0),
      totalQuantity: nextItems.reduce((sum, row) => sum + row.quantity, 0),
    });

    const skuId = item.skuId;
    const pending = qtyDebounceRef.current.get(skuId);
    if (pending?.timer) {
      clearTimeout(pending.timer);
    }

    const timer = setTimeout(() => {
      qtyDebounceRef.current.delete(skuId);

      runSerializedMutation(async () => {
        try {
          const liveRow = itemsRef.current.find((row) => row.skuId === skuId);
          if (!liveRow) return;

          const result = await updateCartQuantityFromClient(liveRow, liveRow.quantity);
          if (result?.rateLimited) {
            setCartActionError(result.error || 'Quá nhiều request — vui lòng thử lại sau vài giây');
            return;
          }
          if (result?.sessionInvalid) {
            if (!isMutatingRef.current) {
              handleActionAuthResponse(result);
            }
            return;
          }
          if (result.success) {
            if (result.quantitySynced) {
              applyQuantitySyncResult(result);
            } else {
              applySummary(result);
            }
            return;
          }

          setCartActionError(result.error || 'Không thể cập nhật số lượng');
          await syncCart(false, { force: true });
        } finally {
          refreshQtySyncPending();
        }
      });
    }, QTY_SYNC_DEBOUNCE_MS);

    qtyDebounceRef.current.set(skuId, { timer, quantity });
  }, [applyQuantitySyncResult, applySummary, refreshQtySyncPending, runSerializedMutation, syncCart]);

  const handleRemove = useCallback((item) => {
    const skuId = item.skuId;

    // Optimistic — UI xóa ngay; giỏ trống hợp lệ khi xóa SP cuối.
    let patched = [];
    setItems((prev) => {
      patched = prev.filter((row) => row.skuId !== skuId);
      return patched;
    });
    writeCartUiSummary({
      items: patched,
      lineCount: patched.length,
      subtotal: patched.reduce((sum, row) => sum + row.price * row.quantity, 0),
      totalQuantity: patched.reduce((sum, row) => sum + row.quantity, 0),
    });
    setSelectedSkuIds((selectedPrev) => {
      const next = new Set(selectedPrev);
      next.delete(skuId);
      if (next.size === 0 && patched.length) {
        return getDefaultSelectedSkuIds(patched);
      }
      return next;
    });
    setCartActionError('');

    runSerializedMutation(async () => {
      const result = await removeCartLineFromClient(item);
      if (result?.rateLimited) {
        setCartActionError(result.error || 'Quá nhiều request — vui lòng thử lại sau vài giây');
        await syncCart(false, { force: true });
        return;
      }
      if (result?.sessionInvalid) {
        if (!isMutatingRef.current) {
          handleActionAuthResponse(result);
        }
        return;
      }
      if (result.success) {
        setCartActionError('');
        if (result.lineRemoved) {
          applyLineRemoveResult(result);
        } else {
          // Guest: summary đầy đủ từ localStorage — cho phép empty.
          applySummary(result, {}, { allowEmpty: true });
        }
        return;
      }

      setCartActionError(result.error || 'Không thể xóa sản phẩm');
      await syncCart(false, { force: true });
    });
  }, [applyLineRemoveResult, applySummary, runSerializedMutation, syncCart]);

  const handleDeleteAll = useCallback(() => {
    if (!items.length) return;

    runSerializedMutation(async () => {
      const snapshot = [...items];
      const { getCartAuthStateAction } = await import('@/lib/actions/cart');
      const { isLoggedIn: hasUserSession } = await getCartAuthStateAction();

      if (!hasUserSession) {
        clearGuestCart();
        setCartActionError('');
        applySummary({
          items: [],
          lineCount: 0,
          totalQuantity: 0,
          subtotal: 0,
          cartId: '',
        }, {}, { allowEmpty: true });
        return;
      }

      let failed = false;
      for (const item of snapshot) {
        const result = await removeCartLineFromClient(item);
        if (!result.success) failed = true;
      }

      if (failed) {
        setCartActionError('Không thể xóa một số sản phẩm — đang tải lại giỏ hàng');
      } else {
        setCartActionError('');
      }

      await syncCart(false, { force: true });
    });
  }, [applySummary, items, runSerializedMutation, syncCart]);

  const handleVariantSwap = useCallback((item, newSkuId, variantLabel = '') => {
    const swapHint = { replacedSkuId: item.skuId, newSkuId };
    const wasSelected = selectedSkuIds.has(item.skuId);

    setItems((prev) => prev.map((row) => (
      row.skuId === item.skuId
        ? {
          ...row,
          skuId: newSkuId,
          variantLabel: variantLabel || row.variantLabel,
        }
        : row
    )));

    if (wasSelected) {
      setSelectedSkuIds((prev) => {
        const next = new Set(prev);
        next.delete(item.skuId);
        next.add(newSkuId);
        return next;
      });
    }

    startMutate(async () => {
      beginCartMutation();
      try {
        const result = await swapCartLineVariantFromClient(item, newSkuId);
        if (!result.success) return;
        applySummary(result, swapHint);
      } finally {
        endCartMutation();
      }
    });
  }, [applySummary, selectedSkuIds]);

  const clearCartAfterOrder = useCallback(() => {
    clearGuestCart();
    setItems([]);
    setSelectedSkuIds(new Set());
    setCartId('');
    clearCartUiSummary();
  }, []);

  return useMemo(() => ({
    allSelected,
    cartActionError,
    cartId,
    clearCartAfterOrder,
    displayItems: items,
    handleDeleteAll,
    handleQuantityChange,
    handleRemove,
    handleVariantSwap,
    hasResolvedOnce,
    isLoading,
    isLoadingRef,
    isLoggedIn,
    isMutating,
    isMutatingRef,
    isQtySyncPending,
    selectedSkuIds,
    setCartActionError,
    setCartId,
    setSelectedSkuIds,
    syncCart,
    toggleSelectAll,
    toggleSelectItem,
  }), [
    allSelected,
    cartActionError,
    cartId,
    clearCartAfterOrder,
    handleDeleteAll,
    handleQuantityChange,
    handleRemove,
    handleVariantSwap,
    hasResolvedOnce,
    isLoading,
    isLoggedIn,
    isMutating,
    isQtySyncPending,
    items,
    selectedSkuIds,
    syncCart,
    toggleSelectAll,
    toggleSelectItem,
  ]);
}
