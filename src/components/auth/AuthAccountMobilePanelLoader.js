'use client';

import dynamic from 'next/dynamic';

const AuthAccountMobilePanel = dynamic(
  () => import('@/components/auth/AuthAccountMobilePanel'),
  { ssr: false },
);

/** Hub tài khoản mobile — tránh usePathname trong SSR layout (cacheComponents). */
export default function AuthAccountMobilePanelLoader() {
  return <AuthAccountMobilePanel />;
}
