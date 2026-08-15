'use client';

import RouteErrorLayout from '@/components/common/RouteErrorLayout';

/**
 * @param {{ error: Error & { digest?: string }, reset: () => void }} props
 */
export default function SearchPageError({ error, reset }) {
  return (
    <RouteErrorLayout
      title="Không tải được kết quả tìm kiếm"
      description="Đã xảy ra lỗi khi tải danh sách sản phẩm. Vui lòng thử lại hoặc quay về trang chủ."
      reset={reset}
      error={error}
    />
  );
}
