'use client';

import {
  CART_CHECKOUT_MOBILE_HEADER_BTN_CLASS,
  CART_CHECKOUT_MOBILE_HEADER_CLASS,
  CART_CHECKOUT_MOBILE_HEADER_TITLE_CLASS,
} from '@/lib/shared/breakpoints';

/**
 * Header checkout mobile — Coolmate: back · Xác nhận thanh toán · đóng (cùng quay về giỏ).
 *
 * @param {{ onBack: () => void; onClose: () => void }} props
 */
export default function CartCheckoutMobileHeader({ onBack, onClose }) {
  return (
    <header className={CART_CHECKOUT_MOBILE_HEADER_CLASS}>
      <button
        type="button"
        onClick={onBack}
        className={CART_CHECKOUT_MOBILE_HEADER_BTN_CLASS}
        aria-label="Quay lại giỏ hàng"
      >
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
          <polyline points="15 18 9 12 15 6" />
        </svg>
      </button>
      <h1 className={CART_CHECKOUT_MOBILE_HEADER_TITLE_CLASS}>Xác nhận thanh toán</h1>
      <button
        type="button"
        onClick={onClose}
        className={CART_CHECKOUT_MOBILE_HEADER_BTN_CLASS}
        aria-label="Quay lại giỏ hàng"
      >
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
          <line x1="18" y1="6" x2="6" y2="18" />
          <line x1="6" y1="6" x2="18" y2="18" />
        </svg>
      </button>
    </header>
  );
}
