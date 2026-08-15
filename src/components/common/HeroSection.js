import { cn } from '@/lib/utils';
import HeroSliderClient from '@/components/common/HeroSliderClient';
import HeroDualImage from '@/components/common/HeroDualImage';
import { getHeroFallbackSlides } from '@/lib/banners/heroFallback';
import { getHeroImageSpec } from '@/lib/shared/breakpoints';

/**
 * HeroSection — ảnh LCP luôn trong document flow (giữ chiều cao).
 * overlay=true: absolute layer từ Suspense — cover, không priority (shell đã LCP).
 *
 * @param {{ images?: import('@/lib/api/banner').BannerSlide[], placement?: string, overlay?: boolean }} props
 */
export default function HeroSection({ images = [], placement = 'home_hero', overlay = false }) {
  const slides = images.length ? images : getHeroFallbackSlides(placement);
  const first = slides[0];
  if (!first) return null;

  const spec = getHeroImageSpec(placement);

  return (
    <section
      aria-label="Banner trang chủ"
      className={cn(
        'relative w-full overflow-hidden leading-[0]',
        !overlay && spec.aspectClass,
        overlay && 'h-full',
      )}
    >
      <div className={cn(!overlay && 'absolute inset-0', overlay && 'relative h-full')}>
        <HeroDualImage
          mobileImg={first.mobileImg}
          desktopImg={first.desktopImg}
          alt={first.alt || 'GreenMate banner 1'}
          mobileW={spec.mobile.w}
          mobileH={spec.mobile.h}
          desktopW={spec.desktop.w}
          desktopH={spec.desktop.h}
          priority={!overlay}
          mode="cover"
        />
      </div>

      <HeroSliderClient
        images={slides}
        slideCount={slides.length}
        placement={placement}
      />
    </section>
  );
}
