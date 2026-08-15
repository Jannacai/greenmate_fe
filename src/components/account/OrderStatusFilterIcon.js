import { ORDER_STATUS_FILTER_ICONS } from '@/lib/orders/orderDisplay';
import { ORDER_STATUS_FILTER_ICON_CLASS } from '@/lib/shared/breakpoints';
import { cn } from '@/lib/utils';

/**
 * Icon tab lọc trạng thái đơn — PNG Coolmate (`public/images/cart/`).
 *
 * @param {{ type: string, className?: string }} props
 */
export default function OrderStatusFilterIcon({ type, className }) {
  const src =
    ORDER_STATUS_FILTER_ICONS[type] ?? ORDER_STATUS_FILTER_ICONS.pending;

  return (
    <img
      src={src}
      alt=""
      aria-hidden="true"
      width={32}
      height={32}
      decoding="async"
      className={cn(ORDER_STATUS_FILTER_ICON_CLASS, className)}
    />
  );
}
