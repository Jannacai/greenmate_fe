import Link from 'next/link';
import { notFound } from 'next/navigation';
import PageContainer from '@/components/common/PageContainer';
import OrderAccountDetail from '@/components/account/OrderAccountDetail';
import { getMyOrderById } from '@/lib/api/order';
import { requireUserSessionPage } from '@/lib/auth/requireUserSessionPage';

export const metadata = {
  title: 'Chi tiết đơn hàng | GreenMate',
  description: 'Xem chi tiết và trạng thái đơn hàng GreenMate của bạn.',
};

/**
 * @param {{ params: Promise<{ id: string }> }} props
 */
export default async function MyOrderDetailPage({ params }) {
  await requireUserSessionPage('/tai-khoan/don-hang');

  const { id } = await params;
  let order = null;

  try {
    order = await getMyOrderById(id);
  } catch {
    notFound();
  }

  if (!order?.id) {
    notFound();
  }

  return (
    <main className="min-h-[60vh] bg-brand-gray py-8 lg:py-12">
      <PageContainer>
        <header>
          <Link
            href="/tai-khoan/don-hang"
            className="text-xs font-medium text-brand-primary hover:underline lg:text-sm"
          >
            ← Đơn hàng của tôi
          </Link>
          <h1 className="mt-2 text-xl font-bold text-brand-dark lg:text-2xl">
            Chi tiết đơn hàng
          </h1>
        </header>

        <OrderAccountDetail order={order} />
      </PageContainer>
    </main>
  );
}
