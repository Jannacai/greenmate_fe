/**
 * Banner hero fallback — ảnh local trong /public, dùng khi Suspense/API chưa sẵn sàng.
 * Giữ cùng URL fallback giữa skeleton và HeroSection khi API trống → LCP ổn định.
 */

/** @typedef {import('@/lib/api/banner').BannerSlide} BannerSlide */

/** @type {Record<string, BannerSlide[]>} */
export const HERO_FALLBACK_SLIDES = {
  home_hero: [
    {
      id: 'fallback-home-1',
      mobileImg: '/images/hero-mobile-1.jpg',
      desktopImg: '/images/hero-desktop-1.jpg',
      alt: 'GreenMate — Hạt dinh dưỡng và sữa hạt organic',
    },
  ],
  hat_hero: [
    {
      id: 'fallback-hat-1',
      mobileImg: '/images/category/herobanner/hat-mobile-1.jpg',
      desktopImg: '/images/category/herobanner/hat-desktop-1.jpg',
      alt: 'Hạt Dinh Dưỡng GreenMate',
    },
  ],
  sua_hero: [
    {
      id: 'fallback-sua-1',
      mobileImg: '/images/category/herobanner/sua-mobile-1.jpg',
      desktopImg: '/images/category/herobanner/sua-desktop-1.jpg',
      alt: 'Sữa Hạt Organic GreenMate',
    },
  ],
};

/**
 * @param {'home_hero' | 'hat_hero' | 'sua_hero'} [placement]
 * @returns {BannerSlide[]}
 */
export function getHeroFallbackSlides(placement = 'home_hero') {
  return HERO_FALLBACK_SLIDES[placement] ?? HERO_FALLBACK_SLIDES.home_hero;
}
