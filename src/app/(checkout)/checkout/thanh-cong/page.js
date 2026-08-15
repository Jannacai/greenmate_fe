'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import PageContainer from '@/components/common/PageContainer';
import CheckoutSuccessCheckIcon from '@/components/checkout/CheckoutSuccessCheckIcon';
import { clearGuestCart } from '@/lib/cart/guestCart';
import { clearCartUiSummary } from '@/lib/cart/cartOwnership';
import { clearLastOrder, readLastOrder } from '@/lib/checkout/orderSession';
import { formatVnd } from '@/lib/mappers/cart';
import { useAuthUiStore } from '@/stores/useAuthUiStore';

export default function CheckoutSuccessPage() {
  const [order] = useState(() => (
    typeof window !== 'undefined' ? readLastOrder() : null
  ));
  const openAuth = useAuthUiStore((s) => s.openAuth);

  useEffect(() => {
    clearLastOrder();
    clearGuestCart();
    clearCartUiSummary();
  }, []);

  return (
    <main className="min-h-[50vh] bg-brand-gray py-8 lg:py-12">
      <PageContainer>
        <div className="mx-auto max-w-lg rounded-xl bg-white p-6 text-center lg:p-8">
          <CheckoutSuccessCheckIcon />
          <h1 className="mt-4 text-xl font-bold text-brand-dark lg:text-2xl">
            Đặt hàng thành công!
          </h1>
          <p className="mt-2 text-sm text-gray-600 lg:text-base">
            {order?.message
              ?? 'Đơn hàng của bạn đã được tiếp nhận và đang được xử lý.'}
          </p>
          {order?.totalCheckout > 0 ? (
            <p className="mt-3 text-base font-bold text-brand-dark lg:text-lg">
              Tổng thanh toán: {formatVnd(order.totalCheckout)}
            </p>
          ) : null}
          {order?.isNewCheckoutUser ? (
            <p className="mt-3 text-sm text-gray-600">
              Chúng tôi đã gửi email xác nhận. Bạn có thể{' '}
              <button
                type="button"
                onClick={() => openAuth({ mode: 'login', returnUrl: '/tai-khoan' })}
                className="text-brand-primary underline"
              >
                đăng nhập
              </button>{' '}
              sau khi đặt mật khẩu để theo dõi đơn hàng.
            </p>
          ) : null}
          <div className="mt-6 flex flex-col gap-2 sm:flex-row sm:justify-center">
            <Link
              href="/tai-khoan/don-hang"
              className="inline-flex min-h-[44px] items-center justify-center rounded-lg bg-brand-primary px-5 text-sm font-semibold text-white hover:opacity-90"
            >
              Xem đơn hàng của tôi
            </Link>
            <Link
              href="/"
              className="inline-flex min-h-[44px] items-center justify-center rounded-lg border border-gray-300 px-5 text-sm font-semibold text-gray-600 hover:border-brand-primary hover:text-brand-primary"
            >
              Tiếp tục mua sắm
            </Link>
          </div>
        </div>
      </PageContainer>
    </main>
  );
}
