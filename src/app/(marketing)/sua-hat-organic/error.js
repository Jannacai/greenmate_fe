'use client';

import RouteErrorLayout from '@/components/common/RouteErrorLayout';

export default function SuaHatOrganicError({ error, reset }) {
  return (
    <RouteErrorLayout
      title="Không thể tải trang Sữa Hạt Organic"
      description="Đã có lỗi xảy ra. Vui lòng thử lại sau."
      reset={reset}
      error={error}
    />
  );
}
