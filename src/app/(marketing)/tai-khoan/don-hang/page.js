import AccountShell from '@/components/account/AccountShell';
import OrderAccountList from '@/components/account/OrderAccountList';
import { getMyOrderStats, getMyOrders, EMPTY_ORDER_STATUS_COUNTS } from '@/lib/api/order';
import { requireUserSessionPage } from '@/lib/auth/requireUserSessionPage';
import { parseListLimit, parseListPage } from '@/lib/shared/listPagination';

export const metadata = {
  title: 'Đơn hàng của tôi | GreenMate',
  description: 'Theo dõi trạng thái đơn hàng GreenMate của bạn.',
};

/**
 * @param {{ searchParams: Promise<{ page?: string, status?: string }> }} props
 */
export default async function MyOrdersPage({ searchParams }) {
  await requireUserSessionPage('/tai-khoan/don-hang');

  const params = await searchParams;
  const page = parseListPage(params.page);
  const limit = parseListLimit(params.limit, 10);
  const status = params.status?.trim() || 'pending';

  let data = { items: [], total: 0, page: 1, limit: 10, hasMore: false };
  let statusCounts = EMPTY_ORDER_STATUS_COUNTS;
  let fetchError = null;

  try {
    const [ordersResult, statsResult] = await Promise.all([
      getMyOrders({ page, limit, status }),
      getMyOrderStats(),
    ]);
    data = ordersResult;
    statusCounts = statsResult;
  } catch (err) {
    fetchError = err?.message ?? 'Không tải được danh sách đơn hàng';
  }

  return (
    <AccountShell activeKey="orders">
      {fetchError ? (
        <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {fetchError}
        </div>
      ) : (
        <OrderAccountList
          orders={data.items}
          total={data.total}
          page={data.page}
          limit={data.limit}
          activeStatus={status}
          statusCounts={statusCounts}
        />
      )}
    </AccountShell>
  );
}
