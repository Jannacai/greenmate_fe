'use client';

import { usePathname } from 'next/navigation';
import Footer from '@/components/layout/Footer';

/** Route không hiển thị footer site (checkout flow). */
const HIDE_FOOTER_PATHS = ['/cart'];

/**
 * Ẩn footer trên một số route — VD trang giỏ có sticky bar bottom.
 */
export default function FooterGate() {
  const pathname = usePathname();
  const hideFooter = HIDE_FOOTER_PATHS.some(
    (path) => pathname === path || pathname.startsWith(`${path}/`),
  );

  if (hideFooter) return null;

  return <Footer />;
}
