'use client';

import { formatVnd } from '@/lib/mappers/cart';
import { PAYMENT_METHODS } from '@/lib/cart/cartPageUtils';
import { cn } from '@/lib/utils';
import {
  CART_STICKY_BAR_CTA_ZONE_CLASS,
  CART_STICKY_BAR_META_DIVIDER_CLASS,
  CART_STICKY_BAR_META_ITEM_CLASS,
  CART_STICKY_BAR_META_LABEL_CLASS,
  CART_STICKY_BAR_META_ZONE_CLASS,
  CART_STICKY_BAR_MOBILE_CART_CTA_ZONE_CLASS,
  CART_STICKY_BAR_MOBILE_CART_PRICE_ZONE_CLASS,
  CART_STICKY_BAR_MOBILE_CART_ROW_CLASS,
  CART_STICKY_BAR_MOBILE_CART_SAVINGS_CLASS,
  CART_STICKY_BAR_MOBILE_CART_TOTAL_CLASS,
  CART_STICKY_BAR_MOBILE_CHECKOUT_META_ROW_CLASS,
  CART_STICKY_BAR_PRICE_ZONE_CLASS,
  CART_STICKY_BAR_SAVINGS_CLASS,
  CART_STICKY_BAR_SHELL_CLASS,
  CART_STICKY_BAR_SUBLINE_CLASS,
  CART_STICKY_BAR_TOTAL_CLASS,
  CART_STICKY_BAR_VOUCHER_BTN_CLASS,
  CART_STICKY_BAR_DESKTOP_VOUCHER_BTN_CLASS,
  CART_STICKY_BAR_VOUCHER_CODE_CLASS,
  CART_STICKY_BAR_VOUCHER_PLACEHOLDER_CLASS,
  CART_STICKY_BAR_ROW_CLASS,
} from '@/lib/shared/breakpoints';

function IconCodTruck() {
  return (
    <svg
      width="28"
      height="28"
      viewBox="0 0 32 32"
      fill="none"
      aria-hidden="true"
      className="shrink-0 text-brand-dark"
    >
      <rect x="3" y="11" width="15" height="10" rx="1.5" stroke="currentColor" strokeWidth="1.5" />
      <path
        d="M18 14h6l3 4.5V21H18v-7Z"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinejoin="round"
      />
      <circle cx="9" cy="23" r="2" stroke="currentColor" strokeWidth="1.5" />
      <circle cx="23" cy="23" r="2" stroke="currentColor" strokeWidth="1.5" />
    </svg>
  );
}

function IconVoucher() {
  return (
    <span
      className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-brand-dark text-[11px] font-bold text-white"
      aria-hidden="true"
    >
      %
    </span>
  );
}

function InfoIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" className="text-brand-primary" aria-hidden="true">
      <circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="1.5" />
      <line x1="12" y1="11" x2="12" y2="16" stroke="currentColor" strokeWidth="1.5" />
      <circle cx="12" cy="8" r="0.75" fill="currentColor" />
    </svg>
  );
}

/**
 * Thanh CTA giỏ hàng — Coolmate: mobile cart 58px · checkout meta + 58px.
 *
 * @param {{
 *   total: number;
 *   savings: number;
 *   paymentMethod: string;
 *   isLoggedIn: boolean;
 *   isPending: boolean;
 *   selectedCount: number;
 *   flowStep?: 'cart' | 'checkout';
 *   isDesktopLayout?: boolean;
 *   voucherDiscount?: number;
 *   appliedVoucherCode?: string | null;
 *   onPrimaryAction: () => void;
 *   onVoucherClick?: () => void;
 *   canPlaceCheckout?: boolean;
 *   checkoutReviewReady?: boolean;
 * }} props
 */
export default function CartStickyBar({
  total,
  savings,
  paymentMethod,
  isLoggedIn,
  isPending,
  selectedCount,
  flowStep = 'checkout',
  isDesktopLayout = false,
  voucherDiscount = 0,
  appliedVoucherCode = null,
  onPrimaryAction,
  onVoucherClick,
  canPlaceCheckout = true,
  checkoutReviewReady = true,
}) {
  const payment = PAYMENT_METHODS.find((m) => m.id === paymentMethod);
  const paymentShortLabel = payment?.label?.replace(/\s*\(COD\)\s*/i, '') ?? 'Thanh toán khi nhận hàng';
  const isMobileCart = !isDesktopLayout && flowStep === 'cart';
  const isMobileCheckout = !isDesktopLayout && flowStep === 'checkout';
  const isDesktopCheckout = isDesktopLayout;
  const showVoucher = isDesktopCheckout || isMobileCheckout;
  const showPaymentMeta = isDesktopLayout || isMobileCheckout;

  let ctaLabel = 'Đặt hàng';
  if (!isDesktopLayout && flowStep === 'cart') {
    ctaLabel = 'Tiếp theo';
  }
  if (isPending) {
    ctaLabel = 'Đang xử lý…';
  }

  const isCheckoutFlow = isDesktopLayout || flowStep === 'checkout';
  const placeBlockedByStock = isCheckoutFlow && selectedCount > 0 && !canPlaceCheckout;
  const ctaDisabled = isPending || selectedCount === 0 || placeBlockedByStock;

  const savingsLine = (className) => (
    <span className={cn(className, savings <= 0 && 'invisible')}>
      Tiết kiệm {formatVnd(Math.max(savings, 0))}
    </span>
  );

  const voucherButton = showVoucher ? (
    <button
      type="button"
      onClick={onVoucherClick}
      className={cn(
        isMobileCheckout
          ? cn(CART_STICKY_BAR_VOUCHER_BTN_CLASS, 'min-w-0 flex-1 flex-col items-end gap-0.5 px-2 py-1')
          : CART_STICKY_BAR_DESKTOP_VOUCHER_BTN_CLASS,
      )}
      aria-label={appliedVoucherCode ? `Voucher ${appliedVoucherCode}` : 'Chọn voucher'}
    >
      {isMobileCheckout ? (
        <>
          <span className="text-[10px] font-medium text-gray-500">Voucher</span>
          <span className="text-sm font-semibold text-brand-primary">
            {appliedVoucherCode ?? 'Chọn mã'}
          </span>
        </>
      ) : (
        <>
          <IconVoucher />
          <div className="flex min-w-0 flex-1 flex-col gap-0.5">
            <span className={CART_STICKY_BAR_META_LABEL_CLASS}>Voucher</span>
            {appliedVoucherCode ? (
              <span className={CART_STICKY_BAR_VOUCHER_CODE_CLASS}>
                {appliedVoucherCode}
              </span>
            ) : (
              <span className={CART_STICKY_BAR_VOUCHER_PLACEHOLDER_CLASS}>
                Chọn mã
              </span>
            )}
          </div>
        </>
      )}
    </button>
  ) : null;

  if (isMobileCheckout) {
    return (
      <div
        className={CART_STICKY_BAR_SHELL_CLASS}
        style={{ paddingBottom: 'env(safe-area-inset-bottom, 0px)' }}
      >
        <div className={CART_STICKY_BAR_MOBILE_CHECKOUT_META_ROW_CLASS}>
          <div className={cn(CART_STICKY_BAR_META_ITEM_CLASS, 'flex-1')}>
            <IconCodTruck />
            <span className={cn(CART_STICKY_BAR_META_LABEL_CLASS, 'truncate')}>
              {paymentShortLabel}
            </span>
          </div>
          <div className={CART_STICKY_BAR_META_DIVIDER_CLASS} aria-hidden="true" />
          {voucherButton}
        </div>
        <div className={cn(CART_STICKY_BAR_MOBILE_CART_ROW_CLASS, 'justify-between')}>
          <div className={CART_STICKY_BAR_MOBILE_CART_PRICE_ZONE_CLASS}>
            <p className={cn(CART_STICKY_BAR_MOBILE_CART_TOTAL_CLASS, 'flex items-center gap-1')}>
              {formatVnd(total)}
              <InfoIcon />
            </p>
            <div className={cn(CART_STICKY_BAR_SUBLINE_CLASS, 'min-h-4')}>
              {savingsLine(CART_STICKY_BAR_MOBILE_CART_SAVINGS_CLASS)}
            </div>
          </div>
          <button
            type="button"
            onClick={onPrimaryAction}
            disabled={ctaDisabled}
            className={CART_STICKY_BAR_MOBILE_CART_CTA_ZONE_CLASS}
          >
            {ctaLabel}
          </button>
        </div>
      </div>
    );
  }

  if (isMobileCart) {
    return (
      <div
        className={CART_STICKY_BAR_SHELL_CLASS}
        style={{ paddingBottom: 'env(safe-area-inset-bottom, 0px)' }}
      >
        <div className={cn(CART_STICKY_BAR_MOBILE_CART_ROW_CLASS, 'justify-between')}>
          <div className={CART_STICKY_BAR_MOBILE_CART_PRICE_ZONE_CLASS}>
            <p className={CART_STICKY_BAR_MOBILE_CART_TOTAL_CLASS}>
              {formatVnd(total)}
            </p>
            <div className={cn(CART_STICKY_BAR_SUBLINE_CLASS, 'min-h-4')}>
              {!isLoggedIn && isMobileCart ? (
                <span className="min-w-0 truncate text-gray-500">
                  Thanh toán không cần đăng nhập
                </span>
              ) : null}
              {savingsLine(CART_STICKY_BAR_MOBILE_CART_SAVINGS_CLASS)}
            </div>
          </div>
          <button
            type="button"
            onClick={onPrimaryAction}
            disabled={ctaDisabled}
            className={CART_STICKY_BAR_MOBILE_CART_CTA_ZONE_CLASS}
          >
            {ctaLabel}
          </button>
        </div>
      </div>
    );
  }

  const priceBlock = (
    <div className={CART_STICKY_BAR_PRICE_ZONE_CLASS}>
      <p className={CART_STICKY_BAR_TOTAL_CLASS}>
        {formatVnd(total)}
      </p>
      <div className={cn(CART_STICKY_BAR_SUBLINE_CLASS, 'min-h-4 justify-center')}>
        {!isLoggedIn && flowStep === 'cart' ? (
          <span className="min-w-0 truncate text-gray-500">
            Thanh toán không cần đăng nhập
          </span>
        ) : null}
        {savingsLine(CART_STICKY_BAR_SAVINGS_CLASS)}
      </div>
    </div>
  );

  const ctaButton = (
    <button
      type="button"
      onClick={onPrimaryAction}
      disabled={ctaDisabled}
      className={cn(CART_STICKY_BAR_CTA_ZONE_CLASS, isPending && 'opacity-80')}
    >
      {ctaLabel}
    </button>
  );

  return (
    <div
      className={CART_STICKY_BAR_SHELL_CLASS}
      style={{ paddingBottom: 'env(safe-area-inset-bottom, 0px)' }}
    >
      <div className={CART_STICKY_BAR_ROW_CLASS}>
        <div className={CART_STICKY_BAR_META_ZONE_CLASS}>
          {showPaymentMeta ? (
            <div className={CART_STICKY_BAR_META_ITEM_CLASS}>
              <IconCodTruck />
              <span className={CART_STICKY_BAR_META_LABEL_CLASS}>{paymentShortLabel}</span>
            </div>
          ) : null}

          {showPaymentMeta && showVoucher ? (
            <div className={CART_STICKY_BAR_META_DIVIDER_CLASS} aria-hidden="true" />
          ) : null}

          {voucherButton}
        </div>

        {priceBlock}
        {ctaButton}
      </div>
    </div>
  );
}
