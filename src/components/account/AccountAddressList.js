'use client';

import {
  formatAddressBoxRecipientLine,
  formatAddressLocationLine,
} from '@/lib/mappers/address';
import {
  CART_ADDRESS_BOOK_DEFAULT_BADGE_CLASS,
  CART_ADDRESS_BOOK_EDIT_BTN_CLASS,
  CART_SHIPPING_ADDRESS_BOX_LINE_CLASS,
  CART_SHIPPING_ADDRESS_BOX_NAME_CLASS,
} from '@/lib/shared/breakpoints';
import { cn } from '@/lib/utils';

/**
 * Danh sách địa chỉ trong tài khoản — quản lý CRUD, không chọn checkout.
 *
 * @param {{
 *   addresses: import('@/lib/mappers/address').UserAddressItem[];
 *   pendingId?: string | null;
 *   onEdit: (id: string) => void;
 *   onSetDefault: (id: string) => void;
 *   onDelete: (id: string) => void;
 * }} props
 */
export default function AccountAddressList({
  addresses,
  pendingId = null,
  onEdit,
  onSetDefault,
  onDelete,
}) {
  if (addresses.length === 0) {
    return (
      <p className="py-6 text-center text-sm text-gray-500">
        Bạn chưa có địa chỉ đã lưu
      </p>
    );
  }

  return (
    <ul className="divide-y divide-gray-100">
      {addresses.map((address) => {
        const isPending = pendingId === address.id;

        return (
          <li key={address.id} className="py-4 first:pt-0 last:pb-0">
            <div className="min-w-0">
              <p className={CART_SHIPPING_ADDRESS_BOX_NAME_CLASS}>
                {formatAddressBoxRecipientLine(address)}
              </p>
              <p className={CART_SHIPPING_ADDRESS_BOX_LINE_CLASS}>
                {formatAddressLocationLine(address)}
              </p>
              {address.isDefault ? (
                <span className={CART_ADDRESS_BOOK_DEFAULT_BADGE_CLASS}>
                  Mặc định
                </span>
              ) : null}
            </div>

            <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-2">
              {!address.isDefault ? (
                <button
                  type="button"
                  disabled={isPending}
                  onClick={() => onSetDefault(address.id)}
                  className={cn(
                    CART_ADDRESS_BOOK_EDIT_BTN_CLASS,
                    'min-h-[44px] disabled:opacity-40',
                  )}
                >
                  {isPending ? 'Đang xử lý…' : 'Đặt mặc định'}
                </button>
              ) : null}
              <button
                type="button"
                disabled={isPending}
                onClick={() => onEdit(address.id)}
                className={cn(
                  CART_ADDRESS_BOOK_EDIT_BTN_CLASS,
                  'min-h-[44px] disabled:opacity-40',
                )}
              >
                Sửa
              </button>
              <button
                type="button"
                disabled={isPending}
                onClick={() => onDelete(address.id)}
                className="min-h-[44px] text-sm text-rose-500 disabled:opacity-40"
              >
                Xóa
              </button>
            </div>
          </li>
        );
      })}
    </ul>
  );
}
