'use client';

import dynamic from 'next/dynamic';

const FooterGate = dynamic(
  () => import('@/components/layout/FooterGate'),
  { ssr: false },
);

/** Footer có điều kiện — tránh usePathname trong SSR layout. */
export default function FooterLoader() {
  return <FooterGate />;
}
