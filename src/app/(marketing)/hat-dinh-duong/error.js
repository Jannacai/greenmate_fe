'use client';

import RouteErrorLayout from '@/components/common/RouteErrorLayout';

export default function HatDinhDuongError({ error, reset }) {
  return (
    <RouteErrorLayout
      title="Không thể tải trang Hạt Dinh Dưỡng"
      description="Đã có lỗi xảy ra. Vui lòng thử lại sau."
      reset={reset}
      error={error}
    />
  );
}
