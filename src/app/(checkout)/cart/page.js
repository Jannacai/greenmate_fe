import { Suspense } from 'react';
import CartPageView from '@/components/cart/CartPageView';
import CartPageSkeleton from '@/components/cart/CartPageSkeleton';

export const metadata = {
  title: 'Giỏ hàng | GreenMate',
  description: 'Xem và chỉnh sửa giỏ hàng GreenMate — giao hàng nhanh toàn quốc.',
};

export default function CartPage() {
  return (
    <Suspense fallback={<CartPageSkeleton />}>
      <CartPageView />
    </Suspense>
  );
}
