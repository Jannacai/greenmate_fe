'use client';

import dynamic from 'next/dynamic';

const NavigationProgress = dynamic(
  () => import('@/components/common/NavigationProgress'),
  { ssr: false },
);

/** Wrapper client — tránh usePathname trong SSR layout (cacheComponents). */
export default function NavigationProgressLoader() {
  return <NavigationProgress />;
}
