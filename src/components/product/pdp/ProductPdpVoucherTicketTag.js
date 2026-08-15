import { PDP_VOUCHER_TICKET_FILL, PDP_VOUCHER_TICKET_TEXT_CLASS } from '@/lib/shared/breakpoints';
import { cn } from '@/lib/utils';

/** Path vé — răng cưa trái/phải (viewBox 100×28). */
const TICKET_SCALLOP_PATH =
  'M5,0 H95 L100,0 L95,7 L100,14 L95,21 L100,28 L95,28 H5 L0,28 L5,21 L0,14 L5,7 L0,0 L5,0 Z';

/**
 * Tag mã giảm PDP — hộp vé răng cưa (Coolmate).
 *
 * @param {{ children: React.ReactNode, className?: string }} props
 */
export default function ProductPdpVoucherTicketTag({ children, className }) {
  return (
    <span
      className={cn(
        'relative inline-flex h-7 min-h-[28px] items-center justify-center px-3.5',
        className,
      )}
    >
      <svg
        className="absolute inset-0 h-full w-full pointer-events-none"
        viewBox="0 0 100 28"
        preserveAspectRatio="none"
        aria-hidden="true"
      >
        <path d={TICKET_SCALLOP_PATH} fill={PDP_VOUCHER_TICKET_FILL} />
      </svg>
      <span className={cn('relative z-10 whitespace-nowrap', PDP_VOUCHER_TICKET_TEXT_CLASS)}>
        {children}
      </span>
    </span>
  );
}
