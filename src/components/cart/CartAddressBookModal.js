'use client';

import { useEffect, useState } from 'react';
import CartAddressBookList from '@/components/cart/CartAddressBookList';
import CartShippingFormFields from '@/components/cart/CartShippingFormFields';
import {
  CART_ADDRESS_BOOK_ADD_BTN_CLASS,
  CART_ADDRESS_BOOK_CONFIRM_BTN_CLASS,
  CART_ADDRESS_BOOK_MODAL_HEADER_CLASS,
  CART_ADDRESS_BOOK_MODAL_OVERLAY_CLASS,
  CART_ADDRESS_BOOK_MODAL_SHELL_CLASS,
  CART_ADDRESS_BOOK_MODAL_TITLE_CLASS,
  CART_ADDRESS_BOOK_SECTION_LABEL_CLASS,
  CART_VOUCHER_WALLET_BODY_CLASS,
} from '@/lib/shared/breakpoints';

/**
 * Modal sổ địa chỉ desktop — list + form thêm/sửa.
 *
 * @param {{
 *   isOpen: boolean;
 *   view: 'list' | 'form';
 *   addresses: import('@/lib/mappers/address').UserAddressItem[];
 *   selectedId: string | null;
 *   formTitle?: string;
 *   form: object;
 *   formErrors: Record<string, string>;
 *   formPending?: boolean;
 *   showDefaultToggle?: boolean;
 *   onClose: () => void;
 *   onSelect: (id: string) => void;
 *   onEdit: (id: string) => void;
 *   onAddNew: () => void;
 *   onFormChange: (field: string, value: string | boolean) => void;
 *   onFormSave: () => void;
 *   onFormBack: () => void;
 * }} props
 */
export default function CartAddressBookModal({
  isOpen,
  view,
  addresses,
  selectedId,
  formTitle = 'Thêm địa chỉ mới',
  form,
  formErrors,
  formPending = false,
  showDefaultToggle = true,
  onClose,
  onSelect,
  onEdit,
  onAddNew,
  onFormChange,
  onFormSave,
  onFormBack,
}) {
  const [draftId, setDraftId] = useState(selectedId);
  const [prevSync, setPrevSync] = useState({ isOpen, selectedId, view });

  if (
    isOpen !== prevSync.isOpen
    || selectedId !== prevSync.selectedId
    || view !== prevSync.view
  ) {
    setPrevSync({ isOpen, selectedId, view });
    if (isOpen && view === 'list') {
      setDraftId(selectedId);
    }
  }

  useEffect(() => {
    if (!isOpen) return undefined;

    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const onKeyDown = (event) => {
      if (event.key === 'Escape') {
        if (view === 'form') onFormBack();
        else onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);

    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [isOpen, onClose, onFormBack, view]);

  if (!isOpen) return null;

  const handleSelect = (id) => {
    setDraftId(id);
    onSelect(id);
  };

  return (
    <div
      className={CART_ADDRESS_BOOK_MODAL_OVERLAY_CLASS}
      role="presentation"
      onClick={onClose}
    >
      <div
        className={CART_ADDRESS_BOOK_MODAL_SHELL_CLASS}
        role="dialog"
        aria-modal="true"
        aria-label={view === 'list' ? 'Chọn địa chỉ nhận hàng' : formTitle}
        onClick={(event) => event.stopPropagation()}
      >
        <header className={CART_ADDRESS_BOOK_MODAL_HEADER_CLASS}>
          {view === 'form' ? (
            <button
              type="button"
              onClick={onFormBack}
              className="flex h-9 w-9 items-center justify-center rounded-full text-gray-500 hover:bg-gray-100"
              aria-label="Quay lại"
            >
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                <polyline points="15 18 9 12 15 6" />
              </svg>
            </button>
          ) : null}
          <h2 className={CART_ADDRESS_BOOK_MODAL_TITLE_CLASS}>
            {view === 'list' ? 'Chọn địa chỉ nhận hàng' : formTitle}
          </h2>
          <button
            type="button"
            onClick={onClose}
            className="flex h-9 w-9 items-center justify-center rounded-full text-gray-500 hover:bg-gray-100 hover:text-brand-dark"
            aria-label="Đóng"
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
              <line x1="18" y1="6" x2="6" y2="18" />
              <line x1="6" y1="6" x2="18" y2="18" />
            </svg>
          </button>
        </header>

        {view === 'list' ? (
          <>
            <p className={CART_ADDRESS_BOOK_SECTION_LABEL_CLASS}>Địa chỉ</p>
            <div className={CART_VOUCHER_WALLET_BODY_CLASS}>
              <CartAddressBookList
                addresses={addresses}
                selectedId={draftId}
                onSelect={handleSelect}
                onEdit={onEdit}
              />
            </div>
            <footer className="shrink-0 border-t border-gray-200 px-4 py-3">
              <button type="button" onClick={onAddNew} className={CART_ADDRESS_BOOK_ADD_BTN_CLASS}>
                <span className="text-lg leading-none" aria-hidden="true">+</span>
                Thêm địa chỉ mới
              </button>
            </footer>
          </>
        ) : (
          <>
            <div className={CART_VOUCHER_WALLET_BODY_CLASS}>
              <CartShippingFormFields
                form={form}
                errors={formErrors}
                onChange={onFormChange}
                showDefaultToggle={showDefaultToggle}
                isDefault={Boolean(form.isDefault)}
                showNote={false}
              />
            </div>
            <footer className="shrink-0 border-t border-gray-200 px-4 py-3">
              <button
                type="button"
                disabled={formPending}
                onClick={onFormSave}
                className={CART_ADDRESS_BOOK_CONFIRM_BTN_CLASS}
              >
                {formPending ? 'Đang lưu…' : 'Hoàn thành'}
              </button>
            </footer>
          </>
        )}
      </div>
    </div>
  );
}
