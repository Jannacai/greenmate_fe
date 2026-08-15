'use client';

import RouteErrorLayout from '@/components/common/RouteErrorLayout';

/**
 * @param {{ error: Error & { digest?: string }, reset: () => void }} props
 */
export default function CategoryProductDetailError({ error, reset }) {
  return (
    <RouteErrorLayout
      title="Không tải được sản phẩm"
      description="Đã xảy ra lỗi khi tải thông tin sản phẩm. Vui lòng thử lại hoặc quay về trang chủ."
      reset={reset}
      error={error}
    />
  );
}
