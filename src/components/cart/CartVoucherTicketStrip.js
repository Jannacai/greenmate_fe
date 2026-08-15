'use client';

import { cn } from '@/lib/utils';

/**
 * Dải phiếu voucher ngang — Coolmate-style (chọn mã → áp dụng).
 *
 * @param {{
 *   vouchers: import('@/lib/mappers/voucher').CartVoucherTicket[];
 *   selectedCode?: string | null;
 *   disabled?: boolean;
 *   isLoading?: boolean;
 *   onSelect: (code: string) => void;
 * }} props
 */
export default function CartVoucherTicketStrip({
  vouchers = [],
  selectedCode = null,
  disabled = false,
  isLoading = false,
  onSelect,
}) {
  if (isLoading) {
    return (
      <div className="mt-4 flex gap-3 overflow-hidden">
        {[0, 1].map((key) => (
          <div
            key={key}
            className="h-[88px] min-w-[220px] flex-1 animate-pulse rounded-xl border border-gray-200 bg-brand-gray lg:min-w-[248px]"
          />
        ))}
      </div>
    );
  }

  if (!vouchers.length) {
    return null;
  }

  return (
    <div
      className="mt-4 flex gap-3 overflow-x-auto pb-1 [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
      role="listbox"
      aria-label="Chọn mã giảm giá"
    >
      {vouchers.map((voucher) => {
        const isSelected = selectedCode === voucher.code;

        return (
          <button
            key={voucher.id}
            type="button"
            role="option"
            aria-selected={isSelected}
            disabled={disabled}
            onClick={() => onSelect(voucher.code)}
            className={cn(
              'flex min-h-[88px] min-w-[220px] max-w-[280px] flex-1 shrink-0 items-start gap-3 rounded-xl border p-3 text-left transition-colors lg:min-w-[248px]',
              'focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-primary/50',
              isSelected
                ? 'border-brand-accent bg-amber-50/80'
                : 'border-gray-200 bg-white hover:border-brand-primary/40',
              disabled && 'cursor-not-allowed opacity-50',
            )}
          >
            <span
              className={cn(
                'mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded-full border',
                isSelected ? 'border-amber-500 bg-amber-500' : 'border-gray-300 bg-white',
              )}
              aria-hidden="true"
            >
              {isSelected ? (
                <span className="h-1.5 w-1.5 rounded-full bg-white" />
              ) : null}
            </span>

            <span className="min-w-0 flex-1">
              <span className="flex flex-wrap items-baseline gap-x-1.5 gap-y-0.5">
                <span className="text-sm font-bold text-brand-dark lg:text-base">
                  {voucher.code}
                </span>
                {voucher.remainingUses > 0 ? (
                  <span className="text-[10px] font-medium text-gray-500 lg:text-xs">
                    (Còn {voucher.remainingUses})
                  </span>
                ) : null}
              </span>
              <span className="mt-1 block text-xs leading-snug text-gray-600 lg:text-sm">
                {voucher.summaryLine}
              </span>
              {voucher.description ? (
                <span className="mt-1 block line-clamp-2 text-[10px] text-gray-400 lg:text-xs">
                  {voucher.description}
                </span>
              ) : null}
            </span>
          </button>
        );
      })}
    </div>
  );
}
