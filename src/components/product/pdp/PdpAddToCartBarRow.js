'use client';

import { IconBag, IconMinus, IconPlus } from '@/components/product/pdp/PdpIcons';
import {
  PDP_ADD_TO_CART_BAR_ROW_CLASS,
  PDP_ADD_TO_CART_BTN_CLASS,
  PDP_ADD_TO_CART_QTY_BTN_CLASS,
  PDP_ADD_TO_CART_QTY_ZONE_CLASS,
} from '@/lib/shared/breakpoints';
import { cn } from '@/lib/utils';

/**
 * Hàng CTA PDP — vùng +/- và nút thêm giỏ (inline + sticky mobile).
 */
export default function PdpAddToCartBarRow({
  quantity,
  onDecrease,
  onIncrease,
  onAdd,
  disabled,
  isAdding,
  addedFeedback,
  className,
  ctaClassName,
}) {
  const ctaLabel = isAdding
    ? 'Đang thêm...'
    : addedFeedback
      ? 'Đã thêm vào giỏ'
      : 'Thêm vào giỏ';

  return (
    <div className={cn(PDP_ADD_TO_CART_BAR_ROW_CLASS, className)}>
      <div className={PDP_ADD_TO_CART_QTY_ZONE_CLASS}>
        <button
          type="button"
          aria-label="Giảm số lượng"
          disabled={quantity <= 1}
          onClick={onDecrease}
          className={PDP_ADD_TO_CART_QTY_BTN_CLASS}
        >
          <IconMinus />
        </button>
        <span className="w-7 text-center text-sm font-bold tabular-nums">
          {quantity}
        </span>
        <button
          type="button"
          aria-label="Tăng số lượng"
          disabled={quantity >= 99}
          onClick={onIncrease}
          className={PDP_ADD_TO_CART_QTY_BTN_CLASS}
        >
          <IconPlus />
        </button>
      </div>
      <button
        type="button"
        disabled={disabled}
        onClick={onAdd}
        className={cn(
          'flex items-center justify-center gap-2 text-sm tracking-wide',
          PDP_ADD_TO_CART_BTN_CLASS,
          ctaClassName,
        )}
      >
        <IconBag />
        {ctaLabel}
      </button>
    </div>
  );
}
