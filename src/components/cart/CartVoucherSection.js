'use client';

import { useTransition } from 'react';
import { cn } from '@/lib/utils';
import { INPUT_CLASS } from '@/lib/cart/cartPageUtils';
import { CART_VOUCHER_SECTION_TITLE_CLASS } from '@/lib/shared/breakpoints';
import CartVoucherTicketStrip from '@/components/cart/CartVoucherTicketStrip';

/**
 * Nhập mã voucher đơn hàng — phiếu voucher API + input (Coolmate).
 *
 * @param {{
 *   code: string;
 *   appliedCode?: string | null;
 *   error?: string;
 *   disabled?: boolean;
 *   isLoggedIn?: boolean;
 *   vouchers?: import('@/lib/mappers/voucher').CartVoucherTicket[];
 *   vouchersLoading?: boolean;
 *   hasSystemVoucherOnCart?: boolean;
 *   onCodeChange: (value: string) => void;
 *   onApply: (code?: string) => void;
 *   onRemove: () => void;
 *   onSelectVoucher?: (code: string) => void;
 * }} props
 */
export default function CartVoucherSection({
  code,
  appliedCode = null,
  error = '',
  disabled = false,
  isLoggedIn = false,
  vouchers = [],
  vouchersLoading = false,
  hasSystemVoucherOnCart = false,
  onCodeChange,
  onApply,
  onRemove,
  onSelectVoucher,
}) {
  const [isPending, startApply] = useTransition();
  const hasApplied = Boolean(appliedCode);
  const selectedTicketCode = hasApplied ? appliedCode : code.trim().toUpperCase() || null;

  const handleSubmit = (event) => {
    event.preventDefault();
    if (disabled || isPending || hasApplied) return;
    startApply(() => onApply());
  };

  const handleSelectVoucher = (nextCode) => {
    onCodeChange(nextCode);
    onSelectVoucher?.(nextCode);
  };

  return (
    <section className="mt-4 rounded-xl bg-white p-4 lg:mt-6 lg:p-6">
      <h2 className={CART_VOUCHER_SECTION_TITLE_CLASS}>Mã giảm giá</h2>

      {hasSystemVoucherOnCart && !hasApplied ? (
        <p className="mt-2 text-xs text-gray-600 lg:text-sm">
          Giá giỏ hàng chưa gồm voucher. Chọn mã bên dưới để áp dụng khi thanh toán.
        </p>
      ) : null}

      <CartVoucherTicketStrip
        vouchers={vouchers}
        selectedCode={selectedTicketCode}
        disabled={disabled || isPending || hasApplied}
        isLoading={vouchersLoading}
        onSelect={handleSelectVoucher}
      />

      {hasApplied ? (
        <div className="mt-4">
          <button
            type="button"
            onClick={onRemove}
            disabled={isPending}
            className="text-xs font-medium text-gray-600 underline-offset-2 hover:text-brand-primary hover:underline lg:text-sm"
          >
            Xóa mã giảm giá{' '}
            <span className="font-bold text-brand-dark">{appliedCode}</span>
          </button>
          <p className="mt-2 text-xs font-medium text-emerald-600 lg:text-sm">
            Mã {appliedCode} đã được áp dụng cho đơn hàng
          </p>
        </div>
      ) : null}

      <form onSubmit={handleSubmit} className="mt-4">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-stretch">
          <input
            type="text"
            value={code}
            onChange={(e) => onCodeChange(e.target.value.toUpperCase())}
            placeholder="Nhập mã giảm giá"
            disabled={disabled || isPending || hasApplied}
            autoComplete="off"
            spellCheck={false}
            className={cn(
              INPUT_CLASS,
              'min-h-[44px] flex-1 uppercase placeholder:normal-case',
              hasApplied && 'bg-brand-gray text-gray-500',
            )}
            aria-label="Mã giảm giá"
          />
          <button
            type="submit"
            disabled={disabled || isPending || hasApplied || !code.trim()}
            className={cn(
              'min-h-[44px] shrink-0 rounded-lg px-5 text-xs font-bold uppercase tracking-wide transition-opacity lg:px-6 lg:text-sm',
              'bg-brand-dark text-white hover:opacity-90 disabled:opacity-40',
            )}
          >
            {isPending ? 'Đang xử lý…' : 'Áp dụng'}
          </button>
        </div>
      </form>

      {!isLoggedIn ? (
        <p className="mt-2 text-xs text-gray-500 lg:text-sm">
          Không cần đăng nhập — mã giảm giá được thẩm định khi đặt hàng.
        </p>
      ) : null}

      {error ? (
        <p className="mt-2 text-xs text-rose-500 lg:text-sm" role="alert">
          {error}
        </p>
      ) : null}
    </section>
  );
}
