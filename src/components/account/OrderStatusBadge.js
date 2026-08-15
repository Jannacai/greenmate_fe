import { ORDER_STATUS_CONFIG } from '@/lib/orders/orderDisplay';
import { cn } from '@/lib/utils';

/**
 * @param {{ status: string, className?: string }} props
 */
export default function OrderStatusBadge({ status, className }) {
  const cfg = ORDER_STATUS_CONFIG[status] ?? ORDER_STATUS_CONFIG.pending;

  return (
    <span
      className={cn(
        'inline-flex items-center rounded-full px-2.5 py-0.5 text-[10px] font-semibold whitespace-nowrap lg:text-xs',
        cfg.badgeClass,
        className,
      )}
    >
      {cfg.label}
    </span>
  );
}
