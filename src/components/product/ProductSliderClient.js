'use client';

import dynamic from 'next/dynamic';
import { useState } from 'react';
import { cn } from '@/lib/utils';
import { useIsDesktop } from '@/hooks/useBreakpoint';

const ProductSlider = dynamic(
  () => import('@/components/product/ProductSlider'),
  { ssr: false, loading: () => null },
);

/**
 * Progressive enhancement (§IX):
 * - Phone + iPad (<1024): chỉ static grid 2 cột.
 * - Desktop (lg+): static 4 card + Swiper overlay khi init.
 */
export default function ProductSliderClient({
  children,
  title,
  link,
  products = [],
  showHeader = true,
  headerSlot = null,
  ariaLabel,
  sectionGapClass,
}) {
  const [desktopReady, setDesktopReady] = useState(false);
  const isDesktop = useIsDesktop();

  if (!products.length) return null;

  const hideStatic = isDesktop && desktopReady;

  return (
    <div className="relative">
      <div
        className={cn(hideStatic && 'invisible pointer-events-none select-none')}
        aria-hidden={hideStatic}
      >
        {children}
      </div>

      {isDesktop && (
        <div
          className={cn(
            'absolute inset-0',
            desktopReady ? 'opacity-100' : 'opacity-0 pointer-events-none',
          )}
          aria-hidden={!desktopReady}
        >
          <ProductSlider
            mode="desktop"
            title={title}
            link={link}
            products={products}
            showHeader={showHeader}
            headerSlot={headerSlot}
            ariaLabel={ariaLabel}
            sectionGapClass={sectionGapClass}
            onReady={() => setDesktopReady(true)}
          />
        </div>
      )}
    </div>
  );
}
