'use client';

import RouteErrorLayout from '@/components/common/RouteErrorLayout';

/**
 * Error boundary — giỏ hàng / checkout (route group checkout).
 */
export default function CheckoutError({ error, reset }) {
  return (
    <RouteErrorLayout
      title="Không thể tải trang thanh toán"
      description="Đã có lỗi xảy ra khi tải giỏ hàng. Vui lòng thử lại sau."
      reset={reset}
      error={error}
    />
  );
}
