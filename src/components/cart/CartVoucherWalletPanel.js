'use client';

import { useEffect, useState, useTransition } from 'react';
import { formatVnd } from '@/lib/mappers/cart';
import { isVoucherEligibleForSubtotal } from '@/lib/mappers/voucher';
import { cn } from '@/lib/utils';
import {
  CART_CHECKOUT_MOBILE_HEADER_BTN_CLASS,
  CART_VOUCHER_WALLET_APPLY_BTN_CLASS,
  CART_VOUCHER_WALLET_BODY_CLASS,
  CART_VOUCHER_WALLET_CONTINUE_BTN_CLASS,
  CART_VOUCHER_WALLET_FOOTER_CLASS,
  CART_VOUCHER_WALLET_FOOTER_SAVINGS_CLASS,
  CART_VOUCHER_WALLET_HEADER_CLASS,
  CART_VOUCHER_WALLET_HEADER_TITLE_CLASS,
  CART_VOUCHER_WALLET_INPUT_CLASS,
  CART_VOUCHER_WALLET_INPUT_ROW_CLASS,
  CART_VOUCHER_WALLET_LIST_TITLE_CLASS,
  CART_VOUCHER_WALLET_NOTICE_BANNER_CLASS,
  CART_VOUCHER_WALLET_PANEL_CLASS,
  CART_VOUCHER_WALLET_TAB_ACTIVE_CLASS,
  CART_VOUCHER_WALLET_TAB_CLASS,
} from '@/lib/shared/breakpoints';
import CartVoucherWalletCard from '@/components/cart/CartVoucherWalletCard';

/**
 * Ví voucher checkout mobile — page trượt từ phải (Coolmate hình 3–4).
 *
 * @param {{
 *   isOpen: boolean;
 *   code: string;
 *   appliedCode?: string | null;
 *   error?: string;
 *   disabled?: boolean;
 *   vouchers?: import('@/lib/mappers/voucher').CartVoucherTicket[];
 *   vouchersLoading?: boolean;
 *   subtotal?: number;
 *   voucherDiscount?: number;
 *   onCodeChange: (value: string) => void;
 *   onApply: (code?: string) => void;
 *   onRemove: () => void;
 *   onSelectVoucher?: (code: string) => void;
 *   onClose: () => void;
 *   onContinue: () => void;
 * }} props
 */
export default function CartVoucherWalletPanel({
  isOpen,
  code,
  appliedCode = null,
  error = '',
  disabled = false,
  vouchers = [],
  vouchersLoading = false,
  subtotal = 0,
  voucherDiscount = 0,
  onCodeChange,
  onApply,
  onRemove,
  onSelectVoucher,
  onClose,
  onContinue,
}) {
  const [isPending, startApply] = useTransition();
  const [noticeDismissed, setNoticeDismissed] = useState(false);
  const hasApplied = Boolean(appliedCode);
  const selectedTicketCode = hasApplied ? appliedCode : code.trim().toUpperCase() || null;

  useEffect(() => {
    if (!isOpen) return undefined;
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = prev;
    };
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) {
      setNoticeDismissed(false);
    }
  }, [isOpen]);

  const handleSubmit = (event) => {
    event.preventDefault();
    if (disabled || isPending || hasApplied) return;
    startApply(() => onApply());
  };

  const handleSelectVoucher = (voucher) => {
    if (!isVoucherEligibleForSubtotal(voucher, subtotal)) return;
    onCodeChange(voucher.code);
    onSelectVoucher?.(voucher.code);
  };

  const sortedVouchers = [...vouchers].sort((a, b) => {
    const aOk = isVoucherEligibleForSubtotal(a, subtotal);
    const bOk = isVoucherEligibleForSubtotal(b, subtotal);
    if (aOk === bOk) return 0;
    return aOk ? -1 : 1;
  });

  return (
    <div
      className={cn(
        CART_VOUCHER_WALLET_PANEL_CLASS,
        isOpen ? 'translate-x-0' : 'pointer-events-none translate-x-full',
      )}
      role="dialog"
      aria-modal="true"
      aria-label="Ví Voucher"
      aria-hidden={!isOpen}
    >
      <header className={CART_VOUCHER_WALLET_HEADER_CLASS}>
        <button
          type="button"
          onClick={onClose}
          className={CART_CHECKOUT_MOBILE_HEADER_BTN_CLASS}
          aria-label="Quay lại"
        >
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
            <polyline points="15 18 9 12 15 6" />
          </svg>
        </button>
        <h2 className={CART_VOUCHER_WALLET_HEADER_TITLE_CLASS}>Ví Voucher</h2>
        <button
          type="button"
          onClick={onClose}
          className={CART_CHECKOUT_MOBILE_HEADER_BTN_CLASS}
          aria-label="Đóng"
        >
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
            <line x1="18" y1="6" x2="6" y2="18" />
            <line x1="6" y1="6" x2="18" y2="18" />
          </svg>
        </button>
      </header>

      <div className={CART_VOUCHER_WALLET_TAB_CLASS}>
        <div className={CART_VOUCHER_WALLET_TAB_ACTIVE_CLASS}>Voucher GreenMate</div>
      </div>

      {!noticeDismissed ? (
        <div className={CART_VOUCHER_WALLET_NOTICE_BANNER_CLASS}>
          <p className="min-w-0 flex-1">
            Mỗi đơn hàng chỉ có thể sử dụng 1 phiếu giảm giá
          </p>
          <button
            type="button"
            onClick={() => setNoticeDismissed(true)}
            className="shrink-0 p-1 text-rose-500"
            aria-label="Đóng thông báo"
          >
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
              <line x1="18" y1="6" x2="6" y2="18" />
              <line x1="6" y1="6" x2="18" y2="18" />
            </svg>
          </button>
        </div>
      ) : null}

      <div className={CART_VOUCHER_WALLET_BODY_CLASS}>
        <form onSubmit={handleSubmit}>
          <label htmlFor="cart-voucher-wallet-code" className="mt-4 block text-sm font-medium text-gray-600">
            Nhập mã giảm giá
          </label>
          <div className={CART_VOUCHER_WALLET_INPUT_ROW_CLASS}>
            <input
              id="cart-voucher-wallet-code"
              type="text"
              value={code}
              onChange={(e) => onCodeChange(e.target.value.toUpperCase())}
              placeholder="Nhập mã giảm giá"
              disabled={disabled || isPending || hasApplied}
              autoComplete="off"
              spellCheck={false}
              className={cn(
                CART_VOUCHER_WALLET_INPUT_CLASS,
                hasApplied && 'bg-brand-gray text-gray-500',
              )}
            />
            <button
              type="submit"
              disabled={disabled || isPending || hasApplied || !code.trim()}
              className={CART_VOUCHER_WALLET_APPLY_BTN_CLASS}
            >
              {isPending ? '…' : 'Áp dụng'}
            </button>
          </div>
        </form>

        {hasApplied ? (
          <div className="mt-3 space-y-2">
            <p className="text-sm text-emerald-600">
              Mã <span className="font-bold">{appliedCode}</span> đã được áp dụng
            </p>
            <button
              type="button"
              onClick={onRemove}
              disabled={isPending}
              className="text-sm text-gray-600 hover:text-brand-primary"
            >
              Xoá mã giảm giá <span className="font-bold text-brand-dark">{appliedCode}</span>
            </button>
          </div>
        ) : null}

        {error ? (
          <p className="mt-2 text-xs text-rose-500" role="alert">
            {error}
          </p>
        ) : null}

        <h3 className={CART_VOUCHER_WALLET_LIST_TITLE_CLASS}>Voucher đề xuất cho bạn</h3>

        {vouchersLoading ? (
          <div className="mt-4 space-y-3">
            {[0, 1, 2].map((key) => (
              <div
                key={key}
                className="h-[120px] animate-pulse rounded-xl bg-brand-gray"
              />
            ))}
          </div>
        ) : null}

        {!vouchersLoading && sortedVouchers.length > 0 ? (
          <ul className="mt-4 space-y-4" role="listbox" aria-label="Voucher đề xuất">
            {sortedVouchers.map((voucher) => {
              const eligible = isVoucherEligibleForSubtotal(voucher, subtotal);
              return (
                <li key={voucher.id}>
                  <CartVoucherWalletCard
                    voucher={voucher}
                    selected={selectedTicketCode === voucher.code}
                    eligible={eligible}
                    disabled={disabled || isPending || hasApplied}
                    onSelect={() => handleSelectVoucher(voucher)}
                  />
                </li>
              );
            })}
          </ul>
        ) : null}

        {!vouchersLoading && sortedVouchers.length === 0 ? (
          <p className="mt-4 text-center text-sm text-gray-500">
            -- Đã hiển thị tất cả voucher thuộc Ví Voucher của bạn --
          </p>
        ) : null}

        {!vouchersLoading && sortedVouchers.length > 0 ? (
          <p className="mt-6 text-center text-xs text-gray-400">
            -- Đã hiển thị tất cả voucher thuộc Ví Voucher của bạn --
          </p>
        ) : null}
      </div>

      <footer className={CART_VOUCHER_WALLET_FOOTER_CLASS}>
        {voucherDiscount > 0 ? (
          <p className={CART_VOUCHER_WALLET_FOOTER_SAVINGS_CLASS}>
            Bạn đã tiết kiệm được{' '}
            <span className="font-bold">{formatVnd(voucherDiscount)}</span>
            {' '}
            từ voucher giảm giá
          </p>
        ) : null}
        <button
          type="button"
          onClick={onContinue}
          className={CART_VOUCHER_WALLET_CONTINUE_BTN_CLASS}
        >
          Tiếp tục thanh toán
        </button>
      </footer>
    </div>
  );
}
