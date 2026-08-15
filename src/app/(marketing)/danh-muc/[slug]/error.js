'use client';

import RouteErrorLayout from '@/components/common/RouteErrorLayout';

/**
 * @param {{ error: Error & { digest?: string }, reset: () => void }} props
 */
export default function CategoryLevel2Error({ error, reset }) {
  return (
    <RouteErrorLayout
      title="Không tải được danh mục"
      description="Đã xảy ra lỗi khi tải danh sách sản phẩm. Vui lòng thử lại hoặc quay về trang chủ."
      reset={reset}
      error={error}
    />
  );
}
