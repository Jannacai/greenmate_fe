'use client';

import { useReportWebVitals } from 'next/web-vitals';

/**
 * Theo dõi Core Web Vitals — production gửi analytics (thay console.log).
 */
export function WebVitals() {
  useReportWebVitals((metric) => {
    if (process.env.NODE_ENV === 'production') {
      // TODO: analytics.track(metric)
    }
  });

  return null;
}
