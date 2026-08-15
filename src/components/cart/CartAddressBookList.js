'use client';

import {
  formatAddressBoxRecipientLine,
  formatAddressLocationLine,
} from '@/lib/mappers/address';
import {
  CART_ADDRESS_BOOK_DEFAULT_BADGE_CLASS,
  CART_ADDRESS_BOOK_EDIT_BTN_CLASS,
  CART_ADDRESS_BOOK_ROW_CLASS,
  CART_SHIPPING_ADDRESS_BOX_LINE_CLASS,
  CART_SHIPPING_ADDRESS_BOX_NAME_CLASS,
} from '@/lib/shared/breakpoints';
import { cn } from '@/lib/utils';

/**
 * Danh sách địa chỉ — Shopee-like (radio · tên · Sửa · địa chỉ · badge mặc định).
 *
 * @param {{
 *   addresses: import('@/lib/mappers/address').UserAddressItem[];
 *   selectedId: string | null;
 *   onSelect: (id: string) => void;
 *   onEdit?: (id: string) => void;
 * }} props
 */
export default function CartAddressBookList({
  addresses,
  selectedId,
  onSelect,
  onEdit,
}) {
  if (addresses.length === 0) {
    return (
      <p className="py-8 text-center text-sm text-gray-500">
        Bạn chưa có địa chỉ đã lưu
      </p>
    );
  }

  return (
    <ul role="listbox" aria-label="Danh sách địa chỉ">
      {addresses.map((address) => {
        const isSelected = selectedId === address.id;

        return (
          <li key={address.id}>
            <div className={cn(CART_ADDRESS_BOOK_ROW_CLASS, 'gap-3')}>
              <button
                type="button"
                role="option"
                aria-selected={isSelected}
                onClick={() => onSelect(address.id)}
                className={cn(
                  'mt-1 flex h-[18px] w-[18px] shrink-0 items-center justify-center rounded-full border-2',
                  isSelected
                    ? 'border-brand-primary bg-brand-primary'
                    : 'border-gray-300 bg-white',
                )}
                aria-label={`Chọn địa chỉ ${address.fullName}`}
              >
                {isSelected ? (
                  <span className="h-1.5 w-1.5 rounded-full bg-white" aria-hidden="true" />
                ) : null}
              </button>

              <button
                type="button"
                onClick={() => onSelect(address.id)}
                className="min-w-0 flex-1 text-left"
              >
                <span className={CART_SHIPPING_ADDRESS_BOX_NAME_CLASS}>
                  {formatAddressBoxRecipientLine(address)}
                </span>
                <span className={CART_SHIPPING_ADDRESS_BOX_LINE_CLASS}>
                  {formatAddressLocationLine(address)}
                </span>
                {address.isDefault ? (
                  <span className={CART_ADDRESS_BOOK_DEFAULT_BADGE_CLASS}>
                    Mặc định
                  </span>
                ) : null}
              </button>

              {onEdit ? (
                <button
                  type="button"
                  onClick={() => onEdit(address.id)}
                  className={cn(CART_ADDRESS_BOOK_EDIT_BTN_CLASS, 'mt-0.5')}
                >
                  Sửa
                </button>
              ) : null}
            </div>
          </li>
        );
      })}
    </ul>
  );
}
