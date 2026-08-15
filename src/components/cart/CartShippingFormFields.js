'use client';

import {
  CART_SHIPPING_COMBO_INPUT_SHELL_CLASS,
  CART_SHIPPING_FIELD_LABEL_CLASS,
  CART_SHIPPING_INPUT_CLASS,
  CART_SHIPPING_NAME_INPUT_INNER_CLASS,
  CART_SHIPPING_SALUTATION_SELECT_CLASS,
  CART_SHIPPING_SALUTATION_TOGGLE_BTN_CLASS,
  CART_SHIPPING_SALUTATION_TOGGLE_SHELL_CLASS,
} from '@/lib/shared/breakpoints';
import { cn } from '@/lib/utils';
import { VIETNAM_PROVINCES } from '@/lib/cart/cartPageUtils';

function CartShippingField({
  id,
  label,
  required = false,
  error,
  className,
  children,
}) {
  return (
    <div className={cn('min-w-0', className)}>
      <label htmlFor={id} className={CART_SHIPPING_FIELD_LABEL_CLASS}>
        {label}
        {required ? ' *' : ''}
      </label>
      <div className="mt-1.5">{children}</div>
      {error ? <p className="mt-1 text-xs text-rose-500">{error}</p> : null}
    </div>
  );
}

function SalutationSelect({ value, onChange, className }) {
  return (
    <div className={cn('relative shrink-0 border-r border-gray-300', className)}>
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className={CART_SHIPPING_SALUTATION_SELECT_CLASS}
        aria-label="Xưng hô"
      >
        <option value="anh">Anh</option>
        <option value="chi">Chị</option>
      </select>
      <svg
        width="12"
        height="12"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        className="pointer-events-none absolute right-2 top-1/2 -translate-y-1/2 text-gray-500"
        aria-hidden="true"
      >
        <polyline points="6 9 12 15 18 9" />
      </svg>
    </div>
  );
}

function SalutationToggle({ value, onChange }) {
  return (
    <div className={CART_SHIPPING_SALUTATION_TOGGLE_SHELL_CLASS}>
      {(['anh', 'chi']).map((key) => (
        <button
          key={key}
          type="button"
          onClick={() => onChange(key)}
          className={cn(
            CART_SHIPPING_SALUTATION_TOGGLE_BTN_CLASS,
            value === key
              ? 'bg-brand-primary text-white'
              : 'bg-white text-gray-600 hover:text-brand-primary',
          )}
        >
          {key === 'anh' ? 'Anh' : 'Chị'}
        </button>
      ))}
    </div>
  );
}

/**
 * Form nhập địa chỉ — checkout guest/mới và thêm/sửa sổ địa chỉ.
 *
 * @param {{
 *   form: object;
 *   errors: Record<string, string>;
 *   onChange: (field: string, value: string | boolean) => void;
 *   showDefaultToggle?: boolean;
 *   isDefault?: boolean;
 *   showNote?: boolean;
 * }} props
 */
export default function CartShippingFormFields({
  form,
  errors,
  onChange,
  showDefaultToggle = false,
  isDefault = false,
  showNote = true,
}) {
  return (
    <div className="grid gap-3">
      <div className="space-y-3 lg:hidden">
        <div className="min-w-0">
          <label htmlFor="addr-form-fullName" className={CART_SHIPPING_FIELD_LABEL_CLASS}>
            Họ tên *
          </label>
          <div className={cn('mt-1.5', CART_SHIPPING_COMBO_INPUT_SHELL_CLASS)}>
            <SalutationSelect
              value={form.salutation}
              onChange={(key) => onChange('salutation', key)}
            />
            <input
              id="addr-form-fullName"
              type="text"
              placeholder="Nhập họ tên của bạn"
              value={form.fullName}
              onChange={(e) => onChange('fullName', e.target.value)}
              className={CART_SHIPPING_NAME_INPUT_INNER_CLASS}
              autoComplete="name"
            />
          </div>
          {errors.fullName ? (
            <p className="mt-1 text-xs text-rose-500">{errors.fullName}</p>
          ) : null}
        </div>

        <CartShippingField
          id="addr-form-phone-mobile"
          label="Số điện thoại"
          required
          error={errors.phone}
        >
          <input
            id="addr-form-phone-mobile"
            type="tel"
            placeholder="Nhập số điện thoại"
            value={form.phone}
            onChange={(e) => onChange('phone', e.target.value)}
            className={CART_SHIPPING_INPUT_CLASS}
            autoComplete="tel"
          />
        </CartShippingField>
      </div>

      <div className="hidden gap-3 lg:grid lg:grid-cols-[auto_1fr_1fr] lg:items-end">
        <div>
          <p className={CART_SHIPPING_FIELD_LABEL_CLASS}>Xưng hô</p>
          <div className="mt-1.5">
            <SalutationToggle
              value={form.salutation}
              onChange={(key) => onChange('salutation', key)}
            />
          </div>
        </div>

        <CartShippingField
          id="addr-form-fullName-desktop"
          label="Họ và tên"
          required
          error={errors.fullName}
        >
          <input
            id="addr-form-fullName-desktop"
            type="text"
            placeholder="Nhập họ và tên"
            value={form.fullName}
            onChange={(e) => onChange('fullName', e.target.value)}
            className={CART_SHIPPING_INPUT_CLASS}
            autoComplete="name"
          />
        </CartShippingField>

        <CartShippingField
          id="addr-form-phone-desktop"
          label="Số điện thoại"
          required
          error={errors.phone}
        >
          <input
            id="addr-form-phone-desktop"
            type="tel"
            placeholder="Nhập số điện thoại"
            value={form.phone}
            onChange={(e) => onChange('phone', e.target.value)}
            className={CART_SHIPPING_INPUT_CLASS}
            autoComplete="tel"
          />
        </CartShippingField>
      </div>

      <CartShippingField id="addr-form-email" label="Email" required error={errors.email}>
        <input
          id="addr-form-email"
          type="email"
          placeholder="Nhập email của bạn"
          value={form.email}
          onChange={(e) => onChange('email', e.target.value)}
          className={CART_SHIPPING_INPUT_CLASS}
          autoComplete="email"
        />
      </CartShippingField>

      <div className="min-w-0">
        <p className={CART_SHIPPING_FIELD_LABEL_CLASS}>Địa chỉ *</p>
        <div className="mt-1.5 space-y-2">
          <div>
            <input
              id="addr-form-address"
              type="text"
              placeholder="Nhập địa chỉ"
              value={form.address}
              onChange={(e) => onChange('address', e.target.value)}
              className={CART_SHIPPING_INPUT_CLASS}
              autoComplete="street-address"
            />
            {errors.address ? (
              <p className="mt-1 text-xs text-rose-500">{errors.address}</p>
            ) : null}
          </div>
          <div>
            <select
              id="addr-form-province"
              value={form.province}
              onChange={(e) => onChange('province', e.target.value)}
              className={cn(CART_SHIPPING_INPUT_CLASS, !form.province && 'text-gray-400')}
            >
              <option value="">Chọn tỉnh/thành phố</option>
              {VIETNAM_PROVINCES.map((name) => (
                <option key={name} value={name}>
                  {name}
                </option>
              ))}
            </select>
            {errors.province ? (
              <p className="mt-1 text-xs text-rose-500">{errors.province}</p>
            ) : null}
          </div>
        </div>
      </div>

      {showNote ? (
        <CartShippingField id="addr-form-note" label="Ghi chú" error={errors.note}>
          <input
            id="addr-form-note"
            type="text"
            placeholder="Nhập ghi chú"
            value={form.note}
            onChange={(e) => onChange('note', e.target.value)}
            className={CART_SHIPPING_INPUT_CLASS}
          />
        </CartShippingField>
      ) : null}

      {showDefaultToggle ? (
        <label className="flex cursor-pointer items-center gap-2 text-sm text-gray-600">
          <input
            type="checkbox"
            checked={isDefault}
            onChange={(e) => onChange('isDefault', e.target.checked)}
            className="h-4 w-4 rounded border-gray-300 text-brand-primary focus:ring-brand-primary/50"
          />
          Đặt làm địa chỉ mặc định
        </label>
      ) : null}
    </div>
  );
}
