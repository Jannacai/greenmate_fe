'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { handleActionAuthResponse } from '@/lib/auth/navigateSessionClear';
import { guestReviewCheckoutAction, reviewCartAvailabilityAction, reviewCheckoutAction } from '@/lib/actions/checkout';
import { cartShippingSchema } from '@/lib/cart/cartPageUtils';
import { mapContactFromShipping } from '@/lib/checkout/checkoutPayload';

const EMPTY_AVAILABILITY = {
  canPlace: true,
  placeBlockReason: null,
  stockIssueBySkuId: {},
  cartKey: '',
};

/**
 * @param {import('@/lib/mappers/cart').CartMiniItem[]} items
 * @param {Set<string>} selectedSkuIds
 */
function mapItemsForCheckoutApi(items, selectedSkuIds) {
  return items
    .filter((item) => selectedSkuIds.has(item.skuId))
    .map((item) => ({
      productId: String(item.productId),
      skuId: String(item.skuId),
      shopId: item.shopId ? String(item.shopId) : undefined,
      quantity: Number(item.quantity),
      price: Number(item.price),
      sellingPrice: Number(item.sellingPrice ?? item.price),
      hasSystemVoucher: Boolean(item.hasSystemVoucher),
    }));
}

/**
 * @param {import('@/lib/mappers/cart').CartMiniItem[]} items
 * @param {Set<string>} selectedSkuIds
 * @param {string} cartId
 * @param {{ code: string, discount?: number } | null} appliedVoucher
 */
function buildCheckoutReviewPayload(items, selectedSkuIds, cartId, appliedVoucher) {
  return {
    cartId: cartId ? String(cartId) : '',
    items: mapItemsForCheckoutApi(items, selectedSkuIds),
    selectedSkuIds: [...selectedSkuIds].map(String),
    appliedVoucher: appliedVoucher
      ? {
        code: String(appliedVoucher.code),
        discount: Number(appliedVoucher.discount ?? 0),
      }
      : null,
  };
}

/**
 * Fingerprint tồn kho — chỉ SKU + quantity (không giá/voucher/cartId).
 *
 * @param {import('@/lib/mappers/cart').CartMiniItem[]} items
 * @param {Set<string>} selectedSkuIds
 */
function buildStockReviewFingerprint(items, selectedSkuIds) {
  return JSON.stringify({
    selectedSkuIds: [...selectedSkuIds].map(String).sort(),
    lines: items
      .filter((item) => selectedSkuIds.has(item.skuId))
      .map((item) => ({
        productId: String(item.productId),
        skuId: String(item.skuId),
        quantity: Number(item.quantity),
      }))
      .sort((a, b) => a.skuId.localeCompare(b.skuId)),
  });
}

/**
 * Fingerprint giỏ đã chọn — giá + voucher (review pricing).
 * @param {import('@/lib/mappers/cart').CartMiniItem[]} items
 * @param {Set<string>} selectedSkuIds
 * @param {string} cartId
 * @param {{ code: string, discount?: number } | null} appliedVoucher
 */
function buildCheckoutReviewFingerprint(items, selectedSkuIds, cartId, appliedVoucher) {
  const payload = buildCheckoutReviewPayload(items, selectedSkuIds, cartId, appliedVoucher);
  return JSON.stringify({
    cartId: payload.cartId,
    selectedSkuIds: [...payload.selectedSkuIds].sort(),
    appliedVoucher: payload.appliedVoucher,
    lines: payload.items
      .map((row) => ({
        skuId: row.skuId,
        quantity: row.quantity,
        price: row.price,
        sellingPrice: row.sellingPrice ?? row.price,
        hasSystemVoucher: Boolean(row.hasSystemVoucher),
      }))
      .sort((a, b) => a.skuId.localeCompare(b.skuId)),
  });
}

/**
 * @param {{ totalCheckout?: number, totalOrder?: number } | null} prev
 * @param {{ totalCheckout?: number, totalOrder?: number } | null} next
 */
function shouldCommitServerCheckout(prev, next) {
  if (!next) return prev !== next;
  if (!prev) return true;
  return (
    prev.totalCheckout !== next.totalCheckout
    || prev.totalOrder !== next.totalOrder
  );
}

/**
 * Review checkout + availability tồn kho nguyên liệu.
 *
 * State production (SWR):
 * - `reviewAvailability` gắn `cartKey` — giữ hiển thị lỗi từng SP cho đến khi giỏ đổi.
 * - Không xóa stockIssue khi review pending / reload / re-login.
 * - Chỉ schedule review sau khi cart sync xong (`hasResolvedOnce && !isLoading`).
 *
 * @param {{
 *   appliedVoucher: { code: string, discount?: number } | null,
 *   cartId: string,
 *   clientOrderTotal: number,
 *   displayItems: import('@/lib/mappers/cart').CartMiniItem[],
 *   form: import('@/lib/cart/cartPageUtils').cartShippingSchema,
 *   hasResolvedOnce: boolean,
 *   isDesktopLayout: boolean,
 *   isLoading: boolean,
 *   isLoadingRef: { current: boolean },
 *   isLoggedIn: boolean,
 *   isMutating: boolean,
 *   isMutatingRef: { current: boolean },
 *   isQtySyncPending?: boolean,
 *   merchandiseSubtotal: number,
 *   mobileStep: string,
 *   selectedItemsLength: number,
 *   selectedSkuIds: Set<string>,
 *   setCartId: import('react').Dispatch<import('react').SetStateAction<string>>,
 *   setOrderError: (message: string, source?: 'client' | 'review' | 'place') => void,
 *   clearOrderErrorUnlessPlace: () => void,
 *   isPlacingRef: { current: boolean },
 *   voucherDiscount: number,
 * }} params
 */
export function useCartCheckoutReview({
  appliedVoucher,
  cartId,
  clearOrderErrorUnlessPlace,
  clientOrderTotal,
  displayItems,
  form,
  hasResolvedOnce,
  isDesktopLayout,
  isLoading,
  isLoadingRef,
  isLoggedIn,
  isMutating,
  isMutatingRef,
  isQtySyncPending = false,
  isPlacingRef,
  merchandiseSubtotal,
  mobileStep,
  selectedItemsLength,
  selectedSkuIds,
  setCartId,
  setOrderError,
  voucherDiscount,
}) {
  const [serverCheckout, setServerCheckout] = useState(null);
  const [reviewedAvailabilityKey, setReviewedAvailabilityKey] = useState('');
  const [reviewedPricingKey, setReviewedPricingKey] = useState('');
  const [reviewAvailability, setReviewAvailability] = useState(EMPTY_AVAILABILITY);
  const [isReviewing, setIsReviewing] = useState(false);

  const availabilityReviewSeqRef = useRef(0);
  const pricingReviewSeqRef = useRef(0);
  const prevLoggedInRef = useRef(isLoggedIn);
  const reviewedAvailabilityKeyRef = useRef('');
  const reviewedPricingKeyRef = useRef('');
  const checkoutPayloadRef = useRef(null);
  const formRef = useRef(form);
  const stockReviewKeyRef = useRef('');
  const checkoutReviewKeyRef = useRef('');

  const checkoutPayloadBase = useMemo(
    () => buildCheckoutReviewPayload(displayItems, selectedSkuIds, cartId, appliedVoucher),
    [appliedVoucher, cartId, displayItems, selectedSkuIds],
  );

  const checkoutReviewKey = useMemo(
    () => buildCheckoutReviewFingerprint(displayItems, selectedSkuIds, cartId, appliedVoucher),
    [appliedVoucher, cartId, displayItems, selectedSkuIds],
  );

  const stockReviewKey = useMemo(
    () => buildStockReviewFingerprint(displayItems, selectedSkuIds),
    [displayItems, selectedSkuIds],
  );

  useEffect(() => {
    checkoutPayloadRef.current = checkoutPayloadBase;
    formRef.current = form;
    stockReviewKeyRef.current = stockReviewKey;
    checkoutReviewKeyRef.current = checkoutReviewKey;
  });

  const guestContactKey = useMemo(() => {
    const parsed = cartShippingSchema.pick({
      fullName: true,
      phone: true,
      email: true,
    }).safeParse(form);
    return parsed.success
      ? `${parsed.data.fullName}|${parsed.data.phone}|${parsed.data.email}`
      : '';
  }, [form]);

  const guestPricingReviewKey = guestContactKey
    ? `${checkoutReviewKey}::${guestContactKey}`
    : '';

  useEffect(() => {
    reviewedAvailabilityKeyRef.current = reviewedAvailabilityKey;
  }, [reviewedAvailabilityKey]);

  useEffect(() => {
    reviewedPricingKeyRef.current = reviewedPricingKey;
  }, [reviewedPricingKey]);

  const pricingReviewReady = isLoggedIn
    ? reviewedPricingKey === checkoutReviewKey
    : (Boolean(guestPricingReviewKey) && reviewedPricingKey === guestPricingReviewKey);

  const totalsInSync = Boolean(serverCheckout) && pricingReviewReady;

  const cartReadyForReview = hasResolvedOnce && !isLoading && selectedItemsLength > 0;

  const availabilityMatchesCart = reviewAvailability.cartKey === stockReviewKey;
  const stockIssueBySkuId = availabilityMatchesCart
    ? reviewAvailability.stockIssueBySkuId
    : {};
  const canPlaceCheckout = (() => {
    if (!cartReadyForReview || selectedItemsLength === 0) return false;
    if (reviewedAvailabilityKey !== stockReviewKey) return false;
    if (availabilityMatchesCart) return reviewAvailability.canPlace;
    return false;
  })();

  const checkoutStockBlockReason = availabilityMatchesCart && !reviewAvailability.canPlace
    ? (reviewAvailability.placeBlockReason
      || 'Một số sản phẩm đã chọn không còn đủ nguyên liệu. Vui lòng giảm số lượng hoặc bỏ sản phẩm khỏi giỏ.')
    : '';

  const orderTotal = totalsInSync
    ? (serverCheckout?.totalCheckout ?? clientOrderTotal)
    : clientOrderTotal;
  const displaySubtotal = totalsInSync
    ? (serverCheckout?.totalOrder ?? merchandiseSubtotal)
    : merchandiseSubtotal;
  const displayVoucherDiscount = totalsInSync
    ? Math.max(0, (serverCheckout?.totalOrder ?? merchandiseSubtotal) - (serverCheckout?.totalCheckout ?? clientOrderTotal))
    : voucherDiscount;

  useEffect(() => {
    const surfaceActive = selectedItemsLength > 0 && (
      isDesktopLayout
      || mobileStep === 'checkout'
      || mobileStep === 'cart'
    );
    const needsStockReview = cartReadyForReview
      && surfaceActive
      && reviewedAvailabilityKeyRef.current !== stockReviewKey;

    if (!needsStockReview) {
      return undefined;
    }

    const debounceMs = 800;
    let cancelled = false;
    let retryTimer = null;
    let reviewTimer = null;

    const commitAvailability = (availability, stockKey) => {
      setReviewAvailability({
        canPlace: availability.canPlace !== false,
        placeBlockReason: availability.placeBlockReason ?? null,
        stockIssueBySkuId: availability.stockIssueBySkuId ?? {},
        cartKey: stockKey,
      });
      setReviewedAvailabilityKey(stockKey);
    };

    const runStockReview = () => {
      if (cancelled) return;
      if (isLoadingRef.current || isMutatingRef.current || isPlacingRef.current) {
        retryTimer = setTimeout(runStockReview, 100);
        return;
      }
      if (reviewedAvailabilityKeyRef.current === stockReviewKey) return;

      const reviewSeq = ++availabilityReviewSeqRef.current;
      const payload = checkoutPayloadRef.current;
      const stockKeyAtStart = stockReviewKey;

      setIsReviewing(true);

      (async () => {
        try {
          const result = await reviewCartAvailabilityAction(payload);
          if (cancelled || reviewSeq !== availabilityReviewSeqRef.current) return;
          if (stockKeyAtStart !== stockReviewKeyRef.current) return;

          if (result.success && result.availability) {
            const availability = result.availability;
            commitAvailability(availability, stockKeyAtStart);

            if (availability.canPlace === false && availability.placeBlockReason) {
              setOrderError(availability.placeBlockReason, 'review');
            } else {
              clearOrderErrorUnlessPlace();
            }
          } else if (result?.rateLimited) {
            // Giữ availability cũ — không logout
          } else if (result.error) {
            setOrderError(result.error, 'review');
          }
        } catch {
          // Transient — giữ availability cũ, retry khi stockReviewKey đổi
        } finally {
          if (!cancelled && reviewSeq === availabilityReviewSeqRef.current) {
            setIsReviewing(false);
          }
        }
      })();
    };

    reviewTimer = setTimeout(runStockReview, debounceMs);

    return () => {
      cancelled = true;
      clearTimeout(retryTimer);
      clearTimeout(reviewTimer);
    };
  }, [
    cartReadyForReview,
    clearOrderErrorUnlessPlace,
    isDesktopLayout,
    isLoadingRef,
    isMutatingRef,
    isPlacingRef,
    mobileStep,
    selectedItemsLength,
    setOrderError,
    stockReviewKey,
  ]);

  /** User login: thẩm định giá + voucher — tách khỏi pre-check tồn kho. */
  useEffect(() => {
    if (!isLoggedIn) {
      return undefined;
    }

    const surfaceActive = selectedItemsLength > 0 && (
      isDesktopLayout
      || mobileStep === 'checkout'
      || mobileStep === 'cart'
    );
    const needsPricing = cartReadyForReview
      && surfaceActive
      && !isMutating
      && !isQtySyncPending
      && reviewedPricingKeyRef.current !== checkoutReviewKey;

    if (!needsPricing) {
      return undefined;
    }

    let cancelled = false;
    let retryTimer = null;
    let reviewTimer = null;

    const runLoggedInPricingReview = () => {
      if (cancelled) return;
      if (isLoadingRef.current || isMutatingRef.current || isPlacingRef.current) {
        retryTimer = setTimeout(runLoggedInPricingReview, 100);
        return;
      }
      if (reviewedPricingKeyRef.current === checkoutReviewKey) return;

      const reviewSeq = ++pricingReviewSeqRef.current;
      const payload = checkoutPayloadRef.current;
      const pricingKeyAtStart = checkoutReviewKey;
      const stockKeyAtStart = stockReviewKey;

      setIsReviewing(true);

      (async () => {
        try {
          const result = await reviewCheckoutAction(payload);
          if (cancelled || reviewSeq !== pricingReviewSeqRef.current) return;
          if (pricingKeyAtStart !== checkoutReviewKeyRef.current) return;

          if (result?.sessionInvalid && isMutatingRef.current) return;
          if (result?.rateLimited) return;

          if (handleActionAuthResponse(result)) return;

          if (result.success) {
            setReviewedPricingKey(pricingKeyAtStart);

            if (result.checkoutOrder) {
              setServerCheckout((prev) => (
                shouldCommitServerCheckout(prev, result.checkoutOrder)
                  ? result.checkoutOrder
                  : prev
              ));
            }
            if (result.cartId) {
              setCartId((prev) => (prev === result.cartId ? prev : result.cartId));
            }

            if (result.availability && stockKeyAtStart === stockReviewKeyRef.current) {
              setReviewAvailability({
                canPlace: result.availability.canPlace !== false,
                placeBlockReason: result.availability.placeBlockReason ?? null,
                stockIssueBySkuId: result.availability.stockIssueBySkuId ?? {},
                cartKey: stockKeyAtStart,
              });
              setReviewedAvailabilityKey(stockKeyAtStart);

              if (result.availability.canPlace === false && result.availability.placeBlockReason) {
                setOrderError(result.availability.placeBlockReason, 'review');
              } else {
                clearOrderErrorUnlessPlace();
              }
            }
          } else if (result.error) {
            setOrderError(result.error, 'review');
          }
        } catch {
          // Giữ pricing + availability cũ
        } finally {
          if (!cancelled && reviewSeq === pricingReviewSeqRef.current) {
            setIsReviewing(false);
          }
        }
      })();
    };

    reviewTimer = setTimeout(runLoggedInPricingReview, 900);

    return () => {
      cancelled = true;
      clearTimeout(retryTimer);
      clearTimeout(reviewTimer);
    };
  }, [
    cartReadyForReview,
    checkoutReviewKey,
    clearOrderErrorUnlessPlace,
    isDesktopLayout,
    isLoggedIn,
    isMutating,
    isQtySyncPending,
    isLoadingRef,
    isMutatingRef,
    isPlacingRef,
    mobileStep,
    selectedItemsLength,
    setCartId,
    setOrderError,
    stockReviewKey,
  ]);

  /** Reset review khi đổi auth — tránh dùng availability guest cho user login. */
  useEffect(() => {
    if (prevLoggedInRef.current === isLoggedIn) return;
    prevLoggedInRef.current = isLoggedIn;

    reviewedAvailabilityKeyRef.current = '';
    reviewedPricingKeyRef.current = '';
    setReviewedAvailabilityKey('');
    setReviewedPricingKey('');
    setReviewAvailability(EMPTY_AVAILABILITY);
    setServerCheckout(null);
  }, [isLoggedIn]);

  /** Guest: full review giá — tách khỏi availability để không cancel pre-check tồn kho. */
  useEffect(() => {
    if (isLoggedIn || !guestPricingReviewKey) {
      return undefined;
    }

    const surfaceActive = selectedItemsLength > 0 && (
      isDesktopLayout
      || mobileStep === 'checkout'
      || mobileStep === 'cart'
    );
    const needsPricing = cartReadyForReview
      && surfaceActive
      && reviewedPricingKeyRef.current !== guestPricingReviewKey;

    if (!needsPricing) {
      return undefined;
    }

    let cancelled = false;
    let retryTimer = null;
    let reviewTimer = null;

    const runGuestPricingReview = () => {
      if (cancelled) return;
      if (isLoadingRef.current || isMutatingRef.current || isPlacingRef.current) {
        retryTimer = setTimeout(runGuestPricingReview, 100);
        return;
      }
      if (reviewedPricingKeyRef.current === guestPricingReviewKey) return;

      const reviewSeq = ++pricingReviewSeqRef.current;
      const payload = checkoutPayloadRef.current;
      const pricingKeyAtStart = guestPricingReviewKey;

      setIsReviewing(true);

      (async () => {
        try {
          const contactCheck = cartShippingSchema.pick({
            fullName: true,
            phone: true,
            email: true,
          }).safeParse(formRef.current);

          if (!contactCheck.success) return;

          const result = await guestReviewCheckoutAction({
            ...payload,
            contact: mapContactFromShipping(contactCheck.data),
          });

          if (cancelled || reviewSeq !== pricingReviewSeqRef.current) return;
          if (pricingKeyAtStart !== guestPricingReviewKey) return;

          if (result.success && result.checkoutOrder) {
            setReviewedPricingKey(guestPricingReviewKey);
            setServerCheckout((prev) => (
              shouldCommitServerCheckout(prev, result.checkoutOrder)
                ? result.checkoutOrder
                : prev
            ));
            if (result.cartId) {
              setCartId((prev) => (prev === result.cartId ? prev : result.cartId));
            }
          } else if (result.error) {
            setOrderError(result.error, 'review');
          }
        } catch {
          // Giữ availability + pricing cũ
        } finally {
          if (!cancelled && reviewSeq === pricingReviewSeqRef.current) {
            setIsReviewing(false);
          }
        }
      })();
    };

    reviewTimer = setTimeout(runGuestPricingReview, 400);

    return () => {
      cancelled = true;
      clearTimeout(retryTimer);
      clearTimeout(reviewTimer);
    };
  }, [
    cartReadyForReview,
    guestPricingReviewKey,
    isDesktopLayout,
    isLoggedIn,
    isLoadingRef,
    isMutatingRef,
    isPlacingRef,
    mobileStep,
    selectedItemsLength,
    setCartId,
    setOrderError,
  ]);

  const checkoutReviewReady = reviewedAvailabilityKey === stockReviewKey && (
    isLoggedIn
      ? pricingReviewReady
      : (!guestPricingReviewKey || pricingReviewReady)
  );

  return {
    canPlaceCheckout,
    checkoutPayloadBase,
    checkoutReviewReady,
    checkoutStockBlockReason,
    displaySubtotal,
    displayVoucherDiscount,
    isReviewing,
    orderTotal,
    resetCheckoutReview: () => {
      setServerCheckout(null);
      setReviewedAvailabilityKey('');
      setReviewedPricingKey('');
      setReviewAvailability(EMPTY_AVAILABILITY);
      setIsReviewing(false);
    },
    serverCheckout,
    stockIssueBySkuId,
    totalsInSync,
  };
}
