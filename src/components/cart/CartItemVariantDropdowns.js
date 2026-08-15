'use client';

import { useEffect, useRef, useState } from 'react';
import { getCartLineVariantPickerAction } from '@/lib/actions/cart';
import { findSkuByTier, isOptionAvailable } from '@/lib/products/productSku';
import {
  CART_ITEM_MOBILE_VARIANTS_ROW_CLASS,
  CART_ITEM_VARIANT_DROPDOWN_CLASS,
  CART_ITEM_VARIANT_DROPDOWN_FIRST_MOBILE_SELECT_CLASS,
  CART_ITEM_VARIANT_DROPDOWN_FIRST_MOBILE_WRAPPER_CLASS,
  CART_ITEM_VARIANT_DROPDOWN_WRAPPER_CLASS,
} from '@/lib/shared/breakpoints';
import { cn } from '@/lib/utils';

/**
 * Pill dropdown chọn biến thể trên dòng giỏ — Coolmate-style.
 *
 * @param {{
 *   item: import('@/lib/mappers/cart').CartMiniItem;
 *   disabled?: boolean;
 *   onSwapVariant: (newSkuId: string, variantLabel?: string) => void;
 *   isMobileLayout?: boolean;
 * }} props
 */
export default function CartItemVariantDropdowns({
  item,
  disabled = false,
  onSwapVariant,
  isMobileLayout = false,
}) {
  const [picker, setPicker] = useState(null);
  const [tierIdx, setTierIdx] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isSwapping, setIsSwapping] = useState(false);
  const pickerRef = useRef(null);

  useEffect(() => {
    let cancelled = false;
    const cached = pickerRef.current;

    if (
      cached?.productId === item.productId
      && cached?.skus?.length
    ) {
      const sku = cached.skus.find((row) => String(row._id) === String(item.skuId));
      if (sku?.sku_tier_idx?.length) {
        setPicker(cached);
        setTierIdx(sku.sku_tier_idx);
        setIsLoading(false);
        return undefined;
      }
    }

    const isNewProduct = !cached || cached.productId !== item.productId;

    (async () => {
      if (isNewProduct) {
        setIsLoading(true);
      }

      const result = await getCartLineVariantPickerAction({
        productId: item.productId,
        skuId: item.skuId,
      });

      if (cancelled) return;

      if (result.success && result.hasVariants) {
        const nextPicker = { ...result, productId: item.productId };
        pickerRef.current = nextPicker;
        setPicker(nextPicker);
        setTierIdx(result.selectedTierIdx ?? []);
      } else if (isNewProduct) {
        pickerRef.current = null;
        setPicker(null);
        setTierIdx(null);
      }
      setIsLoading(false);
    })();

    return () => {
      cancelled = true;
    };
  }, [item.productId, item.skuId]);

  if (isLoading && !picker) {
    return (
      <div
        className={cn(
          isMobileLayout
            ? CART_ITEM_MOBILE_VARIANTS_ROW_CLASS
            : 'flex flex-wrap items-center gap-2',
        )}
        aria-hidden="true"
      >
        <div className="h-8 w-24 animate-pulse rounded-full bg-gray-200 lg:h-10" />
        <div className="h-8 w-16 animate-pulse rounded-full bg-gray-200 lg:h-10" />
      </div>
    );
  }

  if (!picker?.hasVariants || !tierIdx?.length) {
    return null;
  }

  const skus = picker.skus ?? [];

  const handleChange = async (varIdx, optIdx) => {
    const nextTier = [...tierIdx];
    nextTier[varIdx] = optIdx;
    setTierIdx(nextTier);

    const nextSku = findSkuByTier(skus, nextTier);
    if (!nextSku || nextSku._id === item.skuId) return;

    const variantLabel = picker.variations
      .map((variation, idx) => variation.options?.[nextTier[idx]])
      .filter(Boolean)
      .join(' / ');

    setIsSwapping(true);
    try {
      onSwapVariant(String(nextSku._id), variantLabel);
    } finally {
      setIsSwapping(false);
    }
  };

  return (
    <div
      className={cn(
        isMobileLayout
          ? CART_ITEM_MOBILE_VARIANTS_ROW_CLASS
          : 'flex flex-wrap items-center gap-2',
        (isSwapping || disabled) && 'opacity-60',
      )}
    >
      {picker.variations.map((variation, varIdx) => {
        if (!variation?.options?.length) return null;

        const selectedOptIdx = tierIdx[varIdx] ?? 0;
        const isFirstMobile = isMobileLayout && varIdx === 0;

        return (
          <div
            key={variation._id || varIdx}
            className={cn(
              CART_ITEM_VARIANT_DROPDOWN_WRAPPER_CLASS,
              isFirstMobile && CART_ITEM_VARIANT_DROPDOWN_FIRST_MOBILE_WRAPPER_CLASS,
            )}
          >
            <select
              value={selectedOptIdx}
              disabled={disabled || isSwapping || variation.options.length <= 1}
              onChange={(event) => handleChange(varIdx, Number(event.target.value))}
              aria-label={`Chọn ${variation.name || 'biến thể'}`}
              className={cn(
                CART_ITEM_VARIANT_DROPDOWN_CLASS,
                'cursor-pointer',
                isFirstMobile && CART_ITEM_VARIANT_DROPDOWN_FIRST_MOBILE_SELECT_CLASS,
              )}
            >
              {variation.options.map((option, optIdx) => {
                const available = isOptionAvailable(skus, tierIdx, varIdx, optIdx);
                return (
                  <option key={option} value={optIdx} disabled={!available}>
                    {option}
                  </option>
                );
              })}
            </select>
            <svg
              width="12"
              height="12"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              className="pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2 text-gray-500"
              aria-hidden="true"
            >
              <polyline points="6 9 12 15 18 9" />
            </svg>
          </div>
        );
      })}
    </div>
  );
}
