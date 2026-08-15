import { Suspense } from 'react';
import HeroSectionSkeleton from '@/components/common/HeroSectionSkeleton';
import HeroSectionAsync from '@/components/common/HeroSectionAsync';

/**
 * Hero block — shell tĩnh (ảnh fallback + LCP) stream ngay; API banner overlay sau Suspense.
 * Page KHÔNG await getActiveBanners — tránh block toàn bộ HTML shell.
 *
 * @param {{ placement?: 'home_hero' | 'hat_hero' | 'sua_hero' }} props
 */
export default function HeroSectionBlock({ placement = 'home_hero' }) {
  return (
    <div className="relative w-full">
      <HeroSectionSkeleton placement={placement} />
      <Suspense fallback={null}>
        <div className="absolute inset-0 overflow-hidden leading-[0]">
          <HeroSectionAsync placement={placement} overlay />
        </div>
      </Suspense>
    </div>
  );
}
