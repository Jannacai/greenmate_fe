'use client';

import { useEffect } from 'react';
import CartAddressBookList from '@/components/cart/CartAddressBookList';
import {
  CART_ADDRESS_BOOK_ADD_BTN_CLASS,
  CART_ADDRESS_BOOK_BODY_CLASS,
  CART_ADDRESS_BOOK_FOOTER_CLASS,
  CART_ADDRESS_BOOK_HEADER_CLASS,
  CART_ADDRESS_BOOK_HEADER_TITLE_CLASS,
  CART_ADDRESS_BOOK_PANEL_CLASS,
  CART_ADDRESS_BOOK_SECTION_LABEL_CLASS,
  CART_CHECKOUT_MOBILE_HEADER_BTN_CLASS,
} from '@/lib/shared/breakpoints';
import { cn } from '@/lib/utils';

/**
 * Page chọn địa chỉ mobile — Shopee-like.
 *
 * @param {{
 *   isOpen: boolean;
 *   addresses: import('@/lib/mappers/address').UserAddressItem[];
 *   selectedId: string | null;
 *   onBack: () => void;
 *   onSelect: (id: string) => void;
 *   onEdit: (id: string) => void;
 *   onAddNew: () => void;
 * }} props
 */
export default function CartAddressBookMobilePage({
  isOpen,
  addresses,
  selectedId,
  onBack,
  onSelect,
  onEdit,
  onAddNew,
}) {
  useEffect(() => {
    if (!isOpen) return undefined;
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = prev;
    };
  }, [isOpen]);

  return (
    <div
      className={cn(
        CART_ADDRESS_BOOK_PANEL_CLASS,
        isOpen ? 'translate-x-0' : 'pointer-events-none translate-x-full',
      )}
      role="dialog"
      aria-modal="true"
      aria-label="Chọn địa chỉ nhận hàng"
      aria-hidden={!isOpen}
    >
      <header className={CART_ADDRESS_BOOK_HEADER_CLASS}>
        <button
          type="button"
          onClick={onBack}
          className={CART_CHECKOUT_MOBILE_HEADER_BTN_CLASS}
          aria-label="Quay lại"
        >
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
            <polyline points="15 18 9 12 15 6" />
          </svg>
        </button>
        <h1 className={CART_ADDRESS_BOOK_HEADER_TITLE_CLASS}>Chọn địa chỉ nhận hàng</h1>
        <span className={CART_CHECKOUT_MOBILE_HEADER_BTN_CLASS} aria-hidden="true" />
      </header>

      <p className={CART_ADDRESS_BOOK_SECTION_LABEL_CLASS}>Địa chỉ</p>

      <div className={cn(CART_ADDRESS_BOOK_BODY_CLASS, 'px-0 pt-0')}>
        <CartAddressBookList
          addresses={addresses}
          selectedId={selectedId}
          onSelect={onSelect}
          onEdit={onEdit}
        />
      </div>

      <footer className={CART_ADDRESS_BOOK_FOOTER_CLASS}>
        <button type="button" onClick={onAddNew} className={CART_ADDRESS_BOOK_ADD_BTN_CLASS}>
          <span className="text-lg leading-none" aria-hidden="true">+</span>
          Thêm địa chỉ mới
        </button>
      </footer>
    </div>
  );
}
