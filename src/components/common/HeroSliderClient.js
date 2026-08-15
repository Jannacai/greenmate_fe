'use client';

import dynamic from 'next/dynamic';
import { useState, useSyncExternalStore } from 'react';
import { cn } from '@/lib/utils';
import HeroNavStatic from '@/components/common/HeroNavStatic';

const HeroSlider = dynamic(
  () => import('@/components/common/HeroSlider'),
  { ssr: false, loading: () => null },
);

function subscribeNoop() {
  return () => {};
}

/** Chỉ render nav placeholder sau hydrate — tránh className mismatch SSR/client */
function useClientMounted() {
  return useSyncExternalStore(subscribeNoop, () => true, () => false);
}

export default function HeroSliderClient({ images = [], slideCount = 0, placement = 'home_hero' }) {
  const [ready, setReady] = useState(false);
  const mounted = useClientMounted();

  if (!images.length) return null;

  return (
    <>
      {!ready && mounted && (
        <div className="absolute inset-0 z-20 pointer-events-none" aria-hidden="true">
          <HeroNavStatic slideCount={slideCount} />
        </div>
      )}

      {/* Swiper luôn absolute inset-0 — không đổi document flow */}
      <div
        className={cn(
          'absolute inset-0 z-10',
          !ready && 'opacity-0 pointer-events-none',
        )}
        aria-hidden={!ready}
      >
        <HeroSlider images={images} onReady={() => setReady(true)} placement={placement} />
      </div>
    </>
  );
}
