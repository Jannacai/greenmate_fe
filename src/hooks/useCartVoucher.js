'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import { applyCartVoucherAction } from '@/lib/actions/cart';
import { handleActionAuthResponse } from '@/lib/auth/navigateSessionClear';
import { fetchActiveCartVouchersAction } from '@/lib/actions/discount';
import {
  buildSelectedItemsForVoucher,
  resolveVoucherShopId,
} from '@/lib/cart/cartPageUtils';

const CHECKOUT_VOUCHER_KEY = 'greenmate_checkout_voucher';

function readStoredCheckoutVoucher() {
  if (typeof window === 'undefined') return null;
  try {
    const raw = window.sessionStorage.getItem(CHECKOUT_VOUCHER_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    return parsed?.code ? parsed : null;
  } catch {
    return null;
  }
}

function writeStoredCheckoutVoucher(voucher) {
  if (typeof window === 'undefined') return;
  try {
    if (!voucher) {
      window.sessionStorage.removeItem(CHECKOUT_VOUCHER_KEY);
      return;
    }
    window.sessionStorage.setItem(CHECKOUT_VOUCHER_KEY, JSON.stringify(voucher));
  } catch {
    // ignore
  }
}

/**
 * Voucher đơn hàng trang cart.
 *
 * @param {{
 *   displayItems: import('@/lib/mappers/cart').CartMiniItem[],
 *   selectedSkuIds: Set<string>,
 *   selectedItemsLength: number,
 *   onTotalsDirty?: () => void,
 * }} params
 */
export function useCartVoucher({
  displayItems,
  selectedSkuIds,
  selectedItemsLength,
  onTotalsDirty,
}) {
  const [voucherInput, setVoucherInput] = useState('');
  const [appliedVoucher, setAppliedVoucher] = useState(null);
  const [voucherError, setVoucherError] = useState('');
  const [voucherFetch, setVoucherFetch] = useState({ shopId: '', items: [] });

  useEffect(() => {
    const stored = readStoredCheckoutVoucher();
    if (!stored?.code) return;
    setAppliedVoucher(stored);
    setVoucherInput(stored.code);
  }, []);

  const cartShopId = useMemo(() => {
    if (!displayItems.length) return '';
    return resolveVoucherShopId(displayItems, selectedSkuIds) || displayItems[0]?.shopId || '';
  }, [displayItems, selectedSkuIds]);

  const displayVoucherTickets = cartShopId && voucherFetch.shopId === cartShopId
    ? voucherFetch.items
    : [];
  const vouchersLoading = Boolean(cartShopId) && voucherFetch.shopId !== cartShopId;

  useEffect(() => {
    if (!cartShopId) return undefined;

    let cancelled = false;

    fetchActiveCartVouchersAction(cartShopId)
      .then((result) => {
        if (!cancelled) {
          setVoucherFetch({ shopId: cartShopId, items: result.items ?? [] });
        }
      });

    return () => {
      cancelled = true;
    };
  }, [cartShopId]);

  const clearAppliedVoucher = useCallback(() => {
    setAppliedVoucher(null);
    setVoucherInput('');
    setVoucherError('');
    onTotalsDirty?.();
    writeStoredCheckoutVoucher(null);
  }, [onTotalsDirty]);

  const handleApplyVoucher = useCallback(async (overrideCode) => {
    setVoucherError('');

    const code = String(overrideCode ?? voucherInput).trim();
    if (!code) return;

    setVoucherInput(code.toUpperCase());

    const voucherItems = buildSelectedItemsForVoucher(displayItems, selectedSkuIds);
    if (voucherItems.length === 0) {
      setVoucherError('Vui lòng chọn ít nhất một sản phẩm');
      return;
    }

    const shopId = resolveVoucherShopId(displayItems, selectedSkuIds);
    if (!shopId) {
      setVoucherError('Không xác định được cửa hàng — thử tải lại trang');
      return;
    }

    const result = await applyCartVoucherAction({
      code,
      shopId,
      items: voucherItems,
    });

    if (handleActionAuthResponse(result)) return;

    if (result.error) {
      setVoucherError(result.error);
      return;
    }

    const next = {
      code: result.code,
      discount: result.discount,
    };
    setAppliedVoucher(next);
    setVoucherInput(result.code);
    setVoucherError('');
    onTotalsDirty?.();
    writeStoredCheckoutVoucher(next);
  }, [displayItems, onTotalsDirty, selectedSkuIds, voucherInput]);

  const handleSelectVoucher = useCallback((code) => {
    if (appliedVoucher?.code === code) return;
    if (selectedItemsLength > 0) {
      handleApplyVoucher(code);
    }
  }, [appliedVoucher?.code, handleApplyVoucher, selectedItemsLength]);

  return {
    appliedVoucher,
    cartShopId,
    clearAppliedVoucher,
    displayVoucherTickets,
    handleApplyVoucher,
    handleSelectVoucher,
    setVoucherInput,
    voucherError,
    voucherInput,
    vouchersLoading,
  };
}
