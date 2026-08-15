'use client';

import dynamic from 'next/dynamic';

const WebVitals = dynamic(
  () => import('@/components/common/WebVitals').then((m) => ({ default: m.WebVitals })),
  { ssr: false },
);

/** Wrapper client — tránh `ssr:false` dynamic trong Server Component layout */
export default function WebVitalsLoader() {
  return <WebVitals />;
}
