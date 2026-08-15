import Link from 'next/link';
import OrderStatusBadge from '@/components/account/OrderStatusBadge';
import { formatVnd } from '@/lib/mappers/cart';
import { cn } from '@/lib/utils';

/**
 * @param {{ order: import('@/lib/orders/orderDisplay').mapOrderForAccount extends (a: any) => infer R ? R : never }} props
 */
export default function OrderAccountCard({ order }) {
  const detailHref = `/tai-khoan/don-hang/${order.id}`;
  const createdLabel = order.createdAt
    ? new Date(order.createdAt).toLocaleString('vi-VN', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    })
    : '—';

  const previewNames = order.products
    .slice(0, 2)
    .map((item) => item.name)
    .join(', ');

  return (
    <Link
      href={detailHref}
      className={cn(
        'block rounded-xl border border-gray-200 bg-white p-4 transition-colors',
        'hover:border-brand-primary/40 hover:shadow-sm',
      )}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="font-mono text-xs font-semibold text-brand-primary lg:text-sm">
            {order.trackingNumber}
          </p>
          <p className="mt-1 text-xs text-gray-500 lg:text-sm">{createdLabel}</p>
        </div>
        <OrderStatusBadge status={order.status} />
      </div>

      {previewNames ? (
        <p className="mt-3 line-clamp-2 text-sm text-gray-600">{previewNames}</p>
      ) : null}

      <div className="mt-3 flex items-center justify-between gap-3">
        <span className="text-xs text-gray-500 lg:text-sm">
          {order.itemCount} sản phẩm
        </span>
        <span className="text-sm font-bold text-brand-dark lg:text-base whitespace-nowrap">
          {formatVnd(order.checkout.totalCheckout)}
        </span>
      </div>
    </Link>
  );
}
