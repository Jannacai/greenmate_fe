'use client';

import RouteErrorLayout from '@/components/common/RouteErrorLayout';

/**
 * Root error boundary — bắt lỗi render trong toàn bộ app.
 */
export default function GlobalError({ error, reset }) {
  return (
    <RouteErrorLayout
      title="Có lỗi xảy ra"
      description="Trang không thể tải được. Vui lòng thử lại sau."
      reset={reset}
      error={error}
    />
  );
}
