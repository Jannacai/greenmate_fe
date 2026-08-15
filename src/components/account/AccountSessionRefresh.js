'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';

/**
 * Re-verify session khi tab focus — admin khóa tài khoản while user đang ở /tai-khoan.
 * Lần vào trang đã guard bởi requireUserSessionPage — không refresh() on mount.
 */
export default function AccountSessionRefresh() {
  const router = useRouter();

  useEffect(() => {
    const onVisible = () => {
      if (document.visibilityState === 'visible') {
        router.refresh();
      }
    };

    document.addEventListener('visibilitychange', onVisible);
    return () => document.removeEventListener('visibilitychange', onVisible);
  }, [router]);

  return null;
}
