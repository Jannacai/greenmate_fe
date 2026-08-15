import Image from 'next/image';
import Link from 'next/link';
import OrderLiveRefresh from '@/components/account/OrderLiveRefresh';
import OrderStatusBadge from '@/components/account/OrderStatusBadge';
import { formatVnd } from '@/lib/mappers/cart';
import { PAYMENT_METHOD_LABELS } from '@/lib/orders/orderDisplay';
import { ACCOUNT_INNER_SECTION_CLASS } from '@/lib/shared/breakpoints';

/**
 * @param {{ order: NonNullable<ReturnType<typeof import('@/lib/orders/orderDisplay').mapOrderForAccount>> }} props
 */
export default function OrderAccountDetail({ order }) {
  const createdLabel = order.createdAt
    ? new Date(order.createdAt).toLocaleString('vi-VN', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    })
    : '—';

  const paymentMethod = PAYMENT_METHOD_LABELS[order.payment.method] ?? order.payment.method;

  return (
    <div className="mt-5 space-y-4">
      <OrderLiveRefresh intervalMs={30000} />

      <section className={ACCOUNT_INNER_SECTION_CLASS}>
        <div className="flex flex-wrap items-center gap-2">
          <h2 className="font-mono text-base font-bold text-brand-dark lg:text-lg">
            {order.trackingNumber}
          </h2>
          <OrderStatusBadge status={order.status} />
        </div>
        <p className="mt-2 text-xs text-gray-500 lg:text-sm">Đặt lúc {createdLabel}</p>

        <dl className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
          <DetailItem label="Tổng hàng" value={formatVnd(order.checkout.totalOrder)} />
          <DetailItem label="Giảm giá" value={formatVnd(order.checkout.totalDiscount)} />
          <DetailItem label="Phí ship" value={formatVnd(order.checkout.feeShip)} />
          <DetailItem label="Thanh toán" value={paymentMethod} />
          <DetailItem
            label="Khách trả"
            value={formatVnd(order.checkout.totalCheckout)}
            highlight
          />
        </dl>
      </section>

      <section className={ACCOUNT_INNER_SECTION_CLASS}>
        <h3 className="text-sm font-bold text-brand-dark lg:text-base">Địa chỉ giao hàng</h3>
        <p className="mt-2 text-sm text-gray-600 leading-relaxed">{order.shipping.street}</p>
        <p className="mt-1 text-sm text-gray-600">{order.shipping.city}, {order.shipping.country}</p>
        {order.shipping.email ? (
          <p className="mt-2 text-xs text-gray-500">Email: {order.shipping.email}</p>
        ) : null}
      </section>

      <section className={ACCOUNT_INNER_SECTION_CLASS}>
        <h3 className="text-sm font-bold text-brand-dark lg:text-base">Sản phẩm</h3>
        <ul className="mt-4 divide-y divide-gray-100">
          {order.products.map((item) => (
            <li key={`${item.productId}-${item.slug}`} className="flex gap-3 py-3 first:pt-0">
              <div className="relative h-16 w-16 shrink-0 overflow-hidden rounded-lg bg-brand-gray lg:h-20 lg:w-20">
                {item.thumb ? (
                  <Image
                    src={item.thumb}
                    alt={item.name}
                    fill
                    sizes="80px"
                    quality={85}
                    className="object-cover"
                  />
                ) : (
                  <div className="flex h-full w-full items-center justify-center text-xs text-gray-400">
                    SP
                  </div>
                )}
              </div>
              <div className="min-w-0 flex-1">
                {item.slug ? (
                  <Link
                    href={`/san-pham/${item.slug}`}
                    className="line-clamp-2 text-sm font-semibold text-brand-dark hover:text-brand-primary hover:underline"
                  >
                    {item.name}
                  </Link>
                ) : (
                  <p className="line-clamp-2 text-sm font-semibold text-brand-dark">{item.name}</p>
                )}
                <p className="mt-1 text-xs text-gray-500 lg:text-sm">Số lượng: {item.quantity}</p>
              </div>
              <p className="shrink-0 text-sm font-bold text-brand-dark whitespace-nowrap">
                {formatVnd(item.price)}
              </p>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}

/**
 * @param {{ label: string, value: string, highlight?: boolean }} props
 */
function DetailItem({ label, value, highlight = false }) {
  return (
    <div>
      <dt className="text-xs font-medium text-gray-500">{label}</dt>
      <dd className={highlight ? 'mt-0.5 text-sm font-bold text-brand-dark' : 'mt-0.5 text-sm text-brand-dark'}>
        {value}
      </dd>
    </div>
  );
}
