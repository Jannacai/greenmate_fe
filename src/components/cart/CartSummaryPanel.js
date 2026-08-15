'use client';

import { formatVnd } from '@/lib/mappers/cart';
import {
  CART_SUMMARY_ROWS_CLASS,
  CART_SUMMARY_SECTION_CLASS,
  CART_SUMMARY_SHIPPING_DIVIDER_CLASS,
  CART_SUMMARY_TITLE_CLASS,
  CART_SUMMARY_TOTAL_BOTTOM_DIVIDER_CLASS,
  CART_SUMMARY_TOTAL_TOP_DIVIDER_CLASS,
} from '@/lib/shared/breakpoints';
import { cn } from '@/lib/utils';

/**
 * Format tiết kiệm kiểu Coolmate — "394k" từ số tiền VND.
 * @param {number} amount
 */
function formatSavingsShort(amount) {
  if (amount < 1000) return `${amount}đ`;
  const thousands = Math.round(amount / 1000);
  return `${thousands}k`;
}

/**
 * @param {{
 *   subtotal: number;
 *   savings: number;
 *   shippingFee?: number;
 *   voucherDiscount?: number;
 *   appliedVoucherCode?: string | null;
 *   onVoucherClick?: () => void;
 * }} props
 */
export default function CartSummaryPanel({
  subtotal,
  savings,
  shippingFee = 0,
  voucherDiscount = 0,
  appliedVoucherCode = null,
  onVoucherClick,
}) {
  const total = Math.max(0, subtotal - voucherDiscount + shippingFee);
  const totalSavings = savings + voucherDiscount;

  return (
    <section className={CART_SUMMARY_SECTION_CLASS}>
      <h2 className={CART_SUMMARY_TITLE_CLASS}>Chi tiết thanh toán</h2>

      <dl className={CART_SUMMARY_ROWS_CLASS}>
        <div className="flex items-start justify-between gap-4">
          <dt className="text-gray-600">Tạm tính</dt>
          <dd className="text-right">
            <span className="font-semibold text-brand-dark">{formatVnd(subtotal)}</span>
            {savings > 0 ? (
              <p className="mt-0.5 text-xs font-medium italic text-brand-primary">
                (tiết kiệm {formatSavingsShort(savings)})
              </p>
            ) : null}
          </dd>
        </div>

        {onVoucherClick ? (
          <button
            type="button"
            onClick={onVoucherClick}
            className="flex w-full items-center justify-between gap-4 text-left"
          >
            <span className="text-gray-600">Voucher giảm giá</span>
            <span
              className={cn(
                'font-semibold',
                voucherDiscount > 0 || appliedVoucherCode
                  ? 'text-brand-primary'
                  : 'text-gray-500',
              )}
            >
              {appliedVoucherCode
                ? appliedVoucherCode
                : voucherDiscount > 0
                  ? `−${formatVnd(voucherDiscount)}`
                  : 'Chọn mã'}
            </span>
          </button>
        ) : (
          <div className="flex justify-between gap-4">
            <dt className="text-gray-600">Voucher giảm giá</dt>
            <dd
              className={cn(
                'font-semibold',
                voucherDiscount > 0 ? 'text-brand-dark' : 'text-gray-500',
              )}
            >
              {voucherDiscount > 0 ? `−${formatVnd(voucherDiscount)}` : '0đ'}
            </dd>
          </div>
        )}

        <div className={CART_SUMMARY_SHIPPING_DIVIDER_CLASS}>
          <div className="flex justify-between gap-4">
            <dt className="text-gray-600">Phí giao hàng</dt>
            <dd className="font-semibold text-brand-primary">
              {shippingFee === 0 ? 'Miễn phí' : formatVnd(shippingFee)}
            </dd>
          </div>
        </div>

        <div className={CART_SUMMARY_TOTAL_TOP_DIVIDER_CLASS}>
          <div className="flex justify-between gap-4">
            <dt className="text-base font-semibold text-brand-dark lg:font-bold">Thành tiền</dt>
            <dd className="text-base font-semibold text-brand-dark lg:font-bold">{formatVnd(total)}</dd>
          </div>
          {totalSavings > 0 ? (
            <p className="mt-1 text-right text-xs font-medium text-brand-accent">
              Đã giảm {formatVnd(totalSavings)} trên giá gốc
            </p>
          ) : null}
          <div className={CART_SUMMARY_TOTAL_BOTTOM_DIVIDER_CLASS} aria-hidden="true" />
        </div>
      </dl>
    </section>
  );
}
