'use client';

import { cn } from '@/lib/utils';

/**
 * Phiếu voucher dọc — ví voucher checkout mobile (Coolmate hình 3–4).
 *
 * @param {{
 *   voucher: import('@/lib/mappers/voucher').CartVoucherTicket;
 *   selected?: boolean;
 *   eligible?: boolean;
 *   disabled?: boolean;
 *   onSelect: () => void;
 * }} props
 */
export default function CartVoucherWalletCard({
  voucher,
  selected = false,
  eligible = true,
  disabled = false,
  onSelect,
}) {
  const isDisabled = disabled || !eligible;

  return (
    <div className="space-y-2">
      <button
        type="button"
        disabled={isDisabled}
        onClick={onSelect}
        className={cn(
          'relative flex w-full overflow-hidden rounded-xl text-left transition-opacity',
          'focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-primary/50',
          eligible ? 'bg-[#f1f1f1]' : 'bg-[#f1f1f1] opacity-60',
          isDisabled && 'cursor-not-allowed',
        )}
      >
        <div
          className="relative w-4 shrink-0 border-r border-dashed border-gray-300"
          aria-hidden="true"
        >
          <span className="absolute -left-1.5 top-1/2 h-3 w-3 -translate-y-1/2 rounded-full bg-white" />
        </div>

        <div className="flex min-w-0 flex-1 items-start gap-3 p-3 pr-2">
          <div className="min-w-0 flex-1">
            <p className="flex flex-wrap items-baseline gap-x-1.5">
              <span className="text-sm font-semibold text-brand-dark">{voucher.code}</span>
              {voucher.remainingUses > 0 ? (
                <span className="text-xs text-gray-500">
                  (Còn {voucher.remainingUses})
                </span>
              ) : null}
            </p>
            <p className="mt-1 text-xs leading-snug text-gray-600">
              {voucher.summaryLine}
            </p>
            {voucher.description ? (
              <p className="mt-1 line-clamp-2 text-xs leading-snug text-gray-500">
                {voucher.description}
              </p>
            ) : null}
            {voucher.endDateLabel ? (
              <p className="mt-2 text-xs text-gray-500">
                HSD: {voucher.endDateLabel}
              </p>
            ) : null}
            <span className="mt-2 inline-block text-xs font-medium text-brand-primary">
              Điều kiện
            </span>
          </div>

          <span
            className={cn(
              'mt-1 flex h-5 w-5 shrink-0 items-center justify-center rounded-full border',
              selected && eligible
                ? 'border-brand-primary bg-brand-primary'
                : 'border-gray-300 bg-white',
            )}
            aria-hidden="true"
          >
            {selected && eligible ? (
              <span className="h-2 w-2 rounded-full bg-white" />
            ) : null}
          </span>
        </div>
      </button>

      {!eligible ? (
        <p className="rounded-md bg-amber-50 px-3 py-2 text-xs leading-snug text-amber-700">
          <span className="font-bold">**</span>
          {' '}
          Đơn hàng chưa thỏa mãn điều kiện áp dụng mã
        </p>
      ) : null}
    </div>
  );
}
