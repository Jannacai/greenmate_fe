'use client';

import {
  formatAddressBoxRecipientLine,
  formatAddressLocationLine,
} from '@/lib/mappers/address';
import {
  CART_SHIPPING_ADDRESS_BOX_CLASS,
  CART_SHIPPING_ADDRESS_BOX_CHEVRON_CLASS,
  CART_SHIPPING_ADDRESS_BOX_CONTENT_CLASS,
  CART_SHIPPING_ADDRESS_BOX_LINE_CLASS,
  CART_SHIPPING_ADDRESS_BOX_NAME_CLASS,
  CART_SHIPPING_ADDRESS_BOX_PIN_CLASS,
} from '@/lib/shared/breakpoints';

function LocationPinIcon() {
  return (
    <svg
      width="20"
      height="20"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      className={CART_SHIPPING_ADDRESS_BOX_PIN_CLASS}
      aria-hidden="true"
    >
      <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z" />
      <circle cx="12" cy="10" r="3" />
    </svg>
  );
}

/**
 * Box địa chỉ giao hàng trên checkout — Shopee-like, bấm cả hàng mở sổ địa chỉ.
 *
 * @param {{
 *   address: import('@/lib/mappers/address').UserAddressItem;
 *   onOpenAddressBook: () => void;
 * }} props
 */
export default function CartShippingAddressCard({ address, onOpenAddressBook }) {
  return (
    <button
      type="button"
      onClick={onOpenAddressBook}
      className={CART_SHIPPING_ADDRESS_BOX_CLASS}
      aria-label="Chọn địa chỉ nhận hàng"
    >
      <LocationPinIcon />
      <div className={CART_SHIPPING_ADDRESS_BOX_CONTENT_CLASS}>
        <span className={CART_SHIPPING_ADDRESS_BOX_NAME_CLASS}>
          {formatAddressBoxRecipientLine(address)}
        </span>
        <span className={CART_SHIPPING_ADDRESS_BOX_LINE_CLASS}>
          {formatAddressLocationLine(address)}
        </span>
      </div>
      <svg
        width="16"
        height="16"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        className={CART_SHIPPING_ADDRESS_BOX_CHEVRON_CLASS}
        aria-hidden="true"
      >
        <polyline points="9 18 15 12 9 6" />
      </svg>
    </button>
  );
}
