import Link from 'next/link';
import OrderAccountCard from '@/components/account/OrderAccountCard';
import OrderLiveRefresh from '@/components/account/OrderLiveRefresh';
import { ORDER_STATUS_FILTER_TABS } from '@/lib/orders/orderDisplay';
import OrderStatusFilterIcon from '@/components/account/OrderStatusFilterIcon';
import { EMPTY_ORDER_STATUS_COUNTS } from '@/lib/api/order';
import { cn } from '@/lib/utils';
import {
  ACCOUNT_EMPTY_STATE_CLASS,
  ACCOUNT_SECTION_TITLE_CLASS,
  ORDER_STATUS_FILTER_ROW_CLASS,
  ORDER_STATUS_FILTER_TAB_ACTIVE_CLASS,
  ORDER_STATUS_FILTER_TAB_BASE_CLASS,
  ORDER_STATUS_FILTER_TAB_COUNT_CLASS,
  ORDER_STATUS_FILTER_TAB_ICON_WRAP_CLASS,
  ORDER_STATUS_FILTER_TAB_INACTIVE_CLASS,
  ORDER_STATUS_FILTER_TAB_LABEL_CLASS,
  ORDER_STATUS_FILTER_TAB_LABEL_COUNT_CLASS,
} from '@/lib/shared/breakpoints';

/**
 * @param {{
 *   orders: Array<object>,
 *   total: number,
 *   page: number,
 *   limit: number,
 *   activeStatus?: string,
 *   statusCounts?: typeof EMPTY_ORDER_STATUS_COUNTS,
 * }} props
 */
export default function OrderAccountList({
  orders,
  total,
  page,
  limit,
  activeStatus = 'pending',
  statusCounts = EMPTY_ORDER_STATUS_COUNTS,
}) {
  const totalPages = Math.max(1, Math.ceil(total / limit));

  function buildHref(nextPage, status = activeStatus) {
    const qs = new URLSearchParams();
    if (status) qs.set('status', status);
    if (nextPage > 1) qs.set('page', String(nextPage));
    const serialized = qs.toString();
    return serialized ? `/tai-khoan/don-hang?${serialized}` : '/tai-khoan/don-hang';
  }

  return (
    <div className="space-y-5">
      <h2 className={ACCOUNT_SECTION_TITLE_CLASS}>Lịch sử đơn hàng</h2>
      <OrderLiveRefresh intervalMs={30000} />

      <div className={ORDER_STATUS_FILTER_ROW_CLASS}>
        {ORDER_STATUS_FILTER_TABS.map((tab) => {
          const isActive = tab.key === activeStatus;
          const count = Number(statusCounts[tab.key] ?? 0);
          return (
            <Link
              key={tab.key}
              href={buildHref(1, tab.key)}
              className={cn(
                ORDER_STATUS_FILTER_TAB_BASE_CLASS,
                isActive
                  ? ORDER_STATUS_FILTER_TAB_ACTIVE_CLASS
                  : ORDER_STATUS_FILTER_TAB_INACTIVE_CLASS,
              )}
            >
              <span className={ORDER_STATUS_FILTER_TAB_ICON_WRAP_CLASS}>
                <OrderStatusFilterIcon type={tab.key} />
                {count > 0 ? (
                  <span className={ORDER_STATUS_FILTER_TAB_COUNT_CLASS}>
                    {count > 99 ? '99+' : count}
                  </span>
                ) : null}
              </span>
              <span className={ORDER_STATUS_FILTER_TAB_LABEL_CLASS}>
                {tab.label}
                {count > 0 ? (
                  <span className={ORDER_STATUS_FILTER_TAB_LABEL_COUNT_CLASS}>
                    {count > 99 ? '99+' : count}
                  </span>
                ) : null}
              </span>
            </Link>
          );
        })}
      </div>

      {!orders.length ? (
        <div className={ACCOUNT_EMPTY_STATE_CLASS}>
          <h2 className="text-base font-semibold text-brand-dark">Chưa có đơn hàng</h2>
          <p className="mt-2 text-sm text-gray-500">
            Không có đơn ở trạng thái này.
          </p>
          <Link
            href="/"
            className="mt-5 inline-flex min-h-[44px] items-center justify-center rounded-lg bg-brand-primary px-5 text-sm font-semibold text-white hover:opacity-90"
          >
            Mua sắm ngay
          </Link>
        </div>
      ) : (
        <div className="space-y-3">
          {orders.map((order) => (
            <OrderAccountCard key={order.id} order={order} />
          ))}
        </div>
      )}

      {totalPages > 1 ? (
        <div className="flex items-center justify-between gap-3 pt-2">
          {page > 1 ? (
            <Link
              href={buildHref(page - 1)}
              className="inline-flex min-h-[44px] items-center rounded-lg border border-gray-300 px-4 text-sm font-medium text-gray-600 hover:border-brand-primary hover:text-brand-primary"
            >
              Trang trước
            </Link>
          ) : <span />}
          <span className="text-xs text-gray-500 lg:text-sm">
            Trang {page}/{totalPages}
          </span>
          {page < totalPages ? (
            <Link
              href={buildHref(page + 1)}
              className="inline-flex min-h-[44px] items-center rounded-lg border border-gray-300 px-4 text-sm font-medium text-gray-600 hover:border-brand-primary hover:text-brand-primary"
            >
              Trang sau
            </Link>
          ) : <span />}
        </div>
      ) : null}
    </div>
  );
}
