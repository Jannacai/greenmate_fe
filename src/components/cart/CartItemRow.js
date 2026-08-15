'use client';

import Image from 'next/image';
import CartCheckbox from '@/components/cart/CartCheckbox';
import CartItemVariantDropdowns from '@/components/cart/CartItemVariantDropdowns';
import { CART_BULK_ORDER_MESSAGE, CART_LINE_MAX_QUANTITY, CART_TOTAL_MAX_QUANTITY } from '@/lib/cart/cartLimits';
import { formatVnd } from '@/lib/mappers/cart';
import {
  CART_ITEM_DELETE_BTN_CLASS,
  CART_ITEM_IMAGE_SIZES,
  CART_ITEM_IMAGE_SPEC,
  CART_ITEM_NAME_CLASS,
  CART_ITEM_ORIGINAL_PRICE_CLASS,
  CART_ITEM_PRICE_CLASS,
  CART_ITEM_MOBILE_CONTROLS_STACK_CLASS,
  CART_ITEM_QTY_STEPPER_BTN_CLASS,
  CART_ITEM_QTY_STEPPER_CLASS,
  CART_ITEM_QTY_STEPPER_VALUE_CLASS,
  CART_ITEM_VARIANT_CLASS,
} from '@/lib/shared/breakpoints';
import { cn } from '@/lib/utils';

function DeleteButton({ disabled, onClick, className }) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      className={cn(CART_ITEM_DELETE_BTN_CLASS, className)}
    >
      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
        <polyline points="3 6 5 6 21 6" />
        <path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6" />
        <path d="M10 11v6M14 11v6" />
        <path d="M9 6V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2" />
      </svg>
      Xóa
    </button>
  );
}

/**
 * @param {{
 *   lineTotal: number;
 *   originalLineTotal: number | null;
 *   className?: string;
 * }} props
 */
function CartItemPriceColumn({ lineTotal, originalLineTotal, className }) {
  return (
    <div className={cn('shrink-0 text-right', className)}>
      <p className={CART_ITEM_PRICE_CLASS}>
        {formatVnd(lineTotal)}
      </p>
      {originalLineTotal != null ? (
        <p className={CART_ITEM_ORIGINAL_PRICE_CLASS}>
          {formatVnd(originalLineTotal)}
        </p>
      ) : null}
    </div>
  );
}

/**
 * Dòng sản phẩm trang giỏ — mobile Coolmate: giá cùng hàng nút Xóa (dưới số lượng).
 *
 * @param {{
 *   item: import('@/lib/mappers/cart').CartMiniItem;
 *   selected: boolean;
 *   onToggleSelect: () => void;
 *   onQuantityChange: (qty: number) => void;
 *   onRemove: () => void;
 *   onVariantSwap: (newSkuId: string, variantLabel?: string) => void;
 *   cartTotalQuantity?: number;
 *   onCartLimitReached?: () => void;
 *   disabled?: boolean;
 *   stockIssueMessage?: string;
 * }} props
 */
export default function CartItemRow({
  item,
  selected,
  onToggleSelect,
  onQuantityChange,
  onRemove,
  onVariantSwap,
  cartTotalQuantity = 0,
  onCartLimitReached,
  disabled = false,
  stockIssueMessage = '',
}) {
  const handleQty = (delta) => {
    let next = item.quantity + delta;
    if (next < 1) return;
    if (delta > 0) {
      const nextCartTotal = cartTotalQuantity + delta;
      if (nextCartTotal > CART_TOTAL_MAX_QUANTITY) {
        onCartLimitReached?.();
        return;
      }
      if (next > CART_LINE_MAX_QUANTITY) return;
    }
    if (next > CART_LINE_MAX_QUANTITY) {
      next = CART_LINE_MAX_QUANTITY;
    }
    onQuantityChange(next);
  };

  const lineTotal = item.price * item.quantity;
  const originalLineTotal = item.originalPrice != null && item.originalPrice > item.price
    ? item.originalPrice * item.quantity
    : null;
  const isDisabled = disabled;
  const hasStockIssue = Boolean(stockIssueMessage);

  const stockAlert = hasStockIssue ? (
    <p className="mt-1.5 text-xs text-rose-600 lg:text-sm" role="alert">
      {stockIssueMessage}
    </p>
  ) : null;

  const qtyStepper = (
    <div className={CART_ITEM_QTY_STEPPER_CLASS}>
      <button
        type="button"
        onClick={() => handleQty(-1)}
        disabled={isDisabled || item.quantity <= 1}
        className={CART_ITEM_QTY_STEPPER_BTN_CLASS}
        aria-label="Giảm số lượng"
      >
        −
      </button>
      <span className={CART_ITEM_QTY_STEPPER_VALUE_CLASS}>
        {item.quantity}
      </span>
      <button
        type="button"
        onClick={() => handleQty(1)}
        disabled={isDisabled || item.quantity >= CART_LINE_MAX_QUANTITY || cartTotalQuantity >= CART_TOTAL_MAX_QUANTITY}
        className={CART_ITEM_QTY_STEPPER_BTN_CLASS}
        aria-label="Tăng số lượng"
      >
        +
      </button>
    </div>
  );

  return (
    <article
      className={cn(
        'flex gap-2 border-b border-gray-200 py-4 last:border-b-0 lg:gap-3',
        isDisabled && 'opacity-60',
        hasStockIssue && 'bg-rose-50/40',
      )}
    >
      <div className="flex shrink-0 items-start pt-0.5">
        <CartCheckbox
          checked={selected}
          onChange={onToggleSelect}
          disabled={isDisabled}
          aria-label={`Chọn ${item.name}`}
        />
      </div>

      <div className={CART_ITEM_IMAGE_SPEC.wrapperClass}>
        {item.image ? (
          <Image
            src={item.image}
            alt={item.name}
            fill
            sizes={CART_ITEM_IMAGE_SIZES}
            quality={85}
            className="object-cover"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center text-xs text-gray-400">
            Ảnh SP
          </div>
        )}
      </div>

      {/* Mobile — Coolmate: Xóa trái · giá phải cùng một hàng */}
      <div className="flex min-w-0 flex-1 flex-col lg:hidden">
        <h3 className={CART_ITEM_NAME_CLASS}>{item.name}</h3>
        {item.variantLabel ? (
          <p className={CART_ITEM_VARIANT_CLASS}>{item.variantLabel}</p>
        ) : null}
        {stockAlert}

        <div className={CART_ITEM_MOBILE_CONTROLS_STACK_CLASS}>
          <CartItemVariantDropdowns
            item={item}
            disabled={isDisabled}
            isMobileLayout
            onSwapVariant={(newSkuId, variantLabel) => {
              onVariantSwap(newSkuId, variantLabel);
            }}
          />
          {qtyStepper}
        </div>

        <div className="mt-2 flex items-center justify-between gap-3">
          <DeleteButton
            disabled={isDisabled}
            onClick={() => onRemove()}
          />
          <CartItemPriceColumn
            lineTotal={lineTotal}
            originalLineTotal={originalLineTotal}
          />
        </div>
      </div>

      {/* Desktop */}
      <div className="hidden min-w-0 flex-1 flex-col lg:flex">
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0">
            <h3 className={CART_ITEM_NAME_CLASS}>{item.name}</h3>
            {item.variantLabel ? (
              <p className={CART_ITEM_VARIANT_CLASS}>{item.variantLabel}</p>
            ) : null}
            {stockAlert}
          </div>
        </div>

        <div className="mt-2 flex flex-row flex-wrap items-center justify-between gap-2">
          <CartItemVariantDropdowns
            item={item}
            disabled={isDisabled}
            onSwapVariant={(newSkuId, variantLabel) => {
              onVariantSwap(newSkuId, variantLabel);
            }}
          />

          <div className="flex shrink-0 items-center gap-3">
            {qtyStepper}
            <CartItemPriceColumn
              lineTotal={lineTotal}
              originalLineTotal={originalLineTotal}
            />
          </div>
        </div>

        <DeleteButton
          disabled={isDisabled}
          onClick={() => onRemove()}
          className="mt-2"
        />
      </div>
    </article>
  );
}
