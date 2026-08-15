'use client';

import CartCheckbox from '@/components/cart/CartCheckbox';
import CartShippingAddressCard from '@/components/cart/CartShippingAddressCard';
import CartShippingFormFields from '@/components/cart/CartShippingFormFields';
import {
  CART_SHIPPING_FIELD_LABEL_CLASS,
  CART_SHIPPING_INPUT_CLASS,
  CART_SHIPPING_POLICY_LABEL_CLASS,
  CART_SHIPPING_SECTION_TITLE_CLASS,
  CART_SHIPPING_ADDRESS_SECTION_TITLE_CLASS,
  CART_SHIPPING_SECTION_WRAPPER_CLASS,
  CART_DESKTOP_COLUMN_SECTION_OFFSET_CLASS,
} from '@/lib/shared/breakpoints';
import { cn } from '@/lib/utils';

/**
 * @param {{
 *   form: object;
 *   errors: Record<string, string>;
 *   onChange: (field: string, value: string | boolean) => void;
 *   addressBookMode?: boolean;
 *   selectedAddress?: import('@/lib/mappers/address').UserAddressItem | null;
 *   onOpenAddressBook?: () => void;
 * }} props
 */
export default function CartShippingSection({
  form,
  errors,
  onChange,
  addressBookMode = false,
  selectedAddress = null,
  onOpenAddressBook,
}) {
  const showAddressBox = addressBookMode && selectedAddress && onOpenAddressBook;

  return (
    <div className={CART_SHIPPING_SECTION_WRAPPER_CLASS}>
      <h2
        className={cn(
          showAddressBox
            ? CART_SHIPPING_ADDRESS_SECTION_TITLE_CLASS
            : CART_SHIPPING_SECTION_TITLE_CLASS,
        )}
      >
        {showAddressBox ? 'Thông tin giao hàng' : 'Thông tin vận chuyển'}
      </h2>

      <section
        className={cn(
          CART_DESKTOP_COLUMN_SECTION_OFFSET_CLASS,
          showAddressBox
            ? 'lg:rounded-xl lg:border lg:border-gray-200 lg:bg-white lg:p-6'
            : 'lg:rounded-xl lg:border lg:border-gray-200 lg:bg-white lg:p-6',
        )}
      >
        {showAddressBox ? (
          <>
            <CartShippingAddressCard
              address={selectedAddress}
              onOpenAddressBook={onOpenAddressBook}
            />
            <div className="mt-4 min-w-0">
              <label htmlFor="cart-shipping-email-book" className={CART_SHIPPING_FIELD_LABEL_CLASS}>
                Email nhận xác nhận đơn *
              </label>
              <div className="mt-1.5">
                <input
                  id="cart-shipping-email-book"
                  type="email"
                  placeholder="Nhập email của bạn"
                  value={form.email}
                  onChange={(e) => onChange('email', e.target.value)}
                  className={CART_SHIPPING_INPUT_CLASS}
                  autoComplete="email"
                />
              </div>
              {errors.email ? (
                <p className="mt-1 text-xs text-rose-500">{errors.email}</p>
              ) : null}
            </div>
            <div className="mt-4 min-w-0">
              <label htmlFor="cart-shipping-note-book" className={CART_SHIPPING_FIELD_LABEL_CLASS}>
                Ghi chú
              </label>
              <div className="mt-1.5">
                <input
                  id="cart-shipping-note-book"
                  type="text"
                  placeholder="Nhập ghi chú giao hàng (tuỳ chọn)"
                  value={form.note}
                  onChange={(e) => onChange('note', e.target.value)}
                  className={CART_SHIPPING_INPUT_CLASS}
                />
              </div>
              {errors.note ? (
                <p className="mt-1 text-xs text-rose-500">{errors.note}</p>
              ) : null}
            </div>
          </>
        ) : (
          <CartShippingFormFields form={form} errors={errors} onChange={onChange} />
        )}

        <div className={cn(showAddressBox ? 'mt-4' : 'mt-4')}>
          <label className={CART_SHIPPING_POLICY_LABEL_CLASS}>
            <CartCheckbox
              checked={form.agreePolicy}
              onChange={(e) => onChange('agreePolicy', e.target.checked)}
              className="shrink-0"
              aria-label="Đồng ý chính sách bảo vệ dữ liệu"
            />
            <span className="min-w-0">
              <span className="lg:hidden">
                Tôi đã đọc và đồng ý với các thông tin trong{' '}
                <span className="text-brand-primary underline">Chính sách bảo vệ dữ liệu người dùng</span>
                {' '}
                <span className="text-brand-primary underline">Tại đây</span>
              </span>
              <span className="hidden lg:inline">
                Tôi đồng ý với{' '}
                <span className="text-brand-primary underline">Chính sách xử lý dữ liệu cá nhân</span>
                {' '}
                của GreenMate
              </span>
            </span>
          </label>
          {errors.agreePolicy ? (
            <p className="mt-1 text-xs text-rose-500">{errors.agreePolicy}</p>
          ) : null}
        </div>
      </section>
    </div>
  );
}
