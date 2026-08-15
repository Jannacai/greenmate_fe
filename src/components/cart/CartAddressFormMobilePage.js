'use client';

import { useEffect } from 'react';
import CartShippingFormFields from '@/components/cart/CartShippingFormFields';
import {
  CART_ADDRESS_BOOK_BODY_CLASS,
  CART_ADDRESS_BOOK_CONFIRM_BTN_CLASS,
  CART_ADDRESS_BOOK_FOOTER_CLASS,
  CART_ADDRESS_BOOK_HEADER_CLASS,
  CART_ADDRESS_BOOK_HEADER_TITLE_CLASS,
  CART_ADDRESS_BOOK_PANEL_CLASS,
  CART_CHECKOUT_MOBILE_HEADER_BTN_CLASS,
} from '@/lib/shared/breakpoints';
import { cn } from '@/lib/utils';

/**
 * Page thêm/sửa địa chỉ mobile.
 *
 * @param {{
 *   isOpen: boolean;
 *   title: string;
 *   form: object;
 *   errors: Record<string, string>;
 *   isPending?: boolean;
 *   showDefaultToggle?: boolean;
 *   onBack: () => void;
 *   onChange: (field: string, value: string | boolean) => void;
 *   onSave: () => void;
 * }} props
 */
export default function CartAddressFormMobilePage({
  isOpen,
  title,
  form,
  errors,
  isPending = false,
  showDefaultToggle = true,
  onBack,
  onChange,
  onSave,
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
      aria-label={title}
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
        <h1 className={CART_ADDRESS_BOOK_HEADER_TITLE_CLASS}>{title}</h1>
        <span className={CART_CHECKOUT_MOBILE_HEADER_BTN_CLASS} aria-hidden="true" />
      </header>

      <div className={cn(CART_ADDRESS_BOOK_BODY_CLASS, 'pt-4')}>
        {errors._root ? (
          <p className="mb-3 text-sm text-rose-500" role="alert">{errors._root}</p>
        ) : null}
        <CartShippingFormFields
          form={form}
          errors={errors}
          onChange={onChange}
          showDefaultToggle={showDefaultToggle}
          isDefault={Boolean(form.isDefault)}
          showNote={false}
        />
      </div>

      <footer className={CART_ADDRESS_BOOK_FOOTER_CLASS}>
        <button
          type="button"
          disabled={isPending}
          onClick={onSave}
          className={CART_ADDRESS_BOOK_CONFIRM_BTN_CLASS}
        >
          {isPending ? 'Đang lưu…' : 'Hoàn thành'}
        </button>
      </footer>
    </div>
  );
}
