import { redirect } from 'next/navigation';

export const metadata = {
  title: 'Thanh toán | GreenMate',
  description: 'Hoàn tất đơn hàng GreenMate — giao hàng nhanh toàn quốc.',
};

/** Checkout gộp trên /cart — redirect legacy route. */
export default function CheckoutPage() {
  redirect('/cart');
}
