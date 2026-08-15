'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';

/**
 * Làm mới trang đơn hàng theo chu kỳ khi tab đang mở (near-realtime).
 *
 * @param {number} [intervalMs]
 */
export function useOrderPageRefresh(intervalMs = 30000) {
  const router = useRouter();

  useEffect(() => {
    const tick = () => {
      if (document.visibilityState === 'visible') {
        router.refresh();
      }
    };

    const id = window.setInterval(tick, intervalMs);
    return () => window.clearInterval(id);
  }, [router, intervalMs]);
}

/**
 * @param {{ intervalMs?: number }} props
 */
export default function OrderLiveRefresh({ intervalMs = 30000 }) {
  useOrderPageRefresh(intervalMs);

  return (
    <p className="text-xs text-gray-400 lg:text-sm">
      Tự động cập nhật trạng thái mỗi {Math.round(intervalMs / 1000)} giây
    </p>
  );
}
