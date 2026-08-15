import HeroSection from '@/components/common/HeroSection';
import { getActiveBanners } from '@/lib/api/banner';

/**
 * Hero fetch banner server-side — bọc Suspense trong HeroSectionBlock.
 * Trả null khi API trống (shell fallback đủ) hoặc khi chưa có data mới.
 *
 * @param {{ placement?: 'home_hero' | 'hat_hero' | 'sua_hero', overlay?: boolean }} props
 */
export default async function HeroSectionAsync({ placement = 'home_hero', overlay = false }) {
  const heroSlides = await getActiveBanners(placement);
  if (!heroSlides.length) return null;

  return (
    <HeroSection images={heroSlides} placement={placement} overlay={overlay} />
  );
}
