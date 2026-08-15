import { cn } from '@/lib/utils';
import HeroDualImage from '@/components/common/HeroDualImage';
import { getHeroFallbackSlides } from '@/lib/banners/heroFallback';
import { getHeroImageSpec } from '@/lib/shared/breakpoints';

/**
 * Fallback hero có ảnh thật + priority — candidate LCP ngay khi Suspense chưa resolve.
 * Khóa aspect-ratio theo spec (không h-auto theo file ảnh) → cùng chiều cao mọi placement.
 *
 * @param {{ placement?: 'home_hero' | 'hat_hero' | 'sua_hero' }} props
 */
export default function HeroSectionSkeleton({ placement = 'home_hero' }) {
  const first = getHeroFallbackSlides(placement)[0];
  const spec = getHeroImageSpec(placement);

  return (
    <section
      aria-label="Banner trang chủ"
      className={cn('relative w-full overflow-hidden leading-[0]', spec.aspectClass)}
      aria-busy="true"
    >
      <div className="absolute inset-0">
        <HeroDualImage
          mobileImg={first.mobileImg}
          desktopImg={first.desktopImg}
          alt={first.alt}
          mobileW={spec.mobile.w}
          mobileH={spec.mobile.h}
          desktopW={spec.desktop.w}
          desktopH={spec.desktop.h}
          priority
          mode="cover"
        />
      </div>
    </section>
  );
}
