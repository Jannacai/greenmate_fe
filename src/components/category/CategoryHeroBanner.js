import Link from 'next/link';
import HeroDualImage from '@/components/common/HeroDualImage';
import { cn } from '@/lib/utils';
import {
  CATEGORY_HERO_CTA_BOTTOM_CLASS,
  CATEGORY_HERO_CTA_BUTTON_SIZE_CLASS,
  CATEGORY_HERO_CTA_BUTTON_TEXT_CLASS,
  CATEGORY_HERO_CTA_GAP_CLASS,
  CATEGORY_HERO_CTA_TITLE_CLASS,
  CATEGORY_HERO_IMAGE_SPEC,
} from '@/lib/shared/breakpoints';
import { PAGE_PADDING_X_CLASS } from '@/lib/shared/pageLayout';

/**
 * CategoryHeroBanner — banner strip giữa trang home (Coolmate-style).
 *
 * Kích thước render (full-width):
 * - Phone (<768): mobileImg · aspect 375/400 → SE 375×400, 12 Pro 390×416
 * - iPad + desktop (≥768): desktopImg · aspect 820/256 → iPad 820×256, desktop ~1009×315
 */
export default function CategoryHeroBanner({ image, title, link, priority = false }) {
  const { desktopImg, mobileImg } = image;
  const { mobile, desktop, aspectClass, desktopImageFrom } = CATEGORY_HERO_IMAGE_SPEC;

  return (
    <section
      aria-label={`Banner danh mục ${title}`}
      className="relative w-full overflow-hidden leading-[0]"
    >
      <div className={cn('relative w-full', aspectClass)}>
        <HeroDualImage
          mobileImg={mobileImg}
          desktopImg={desktopImg}
          alt={`${title} — banner`}
          mobileW={mobile.w}
          mobileH={mobile.h}
          desktopW={desktop.w}
          desktopH={desktop.h}
          priority={priority}
          mode="cover"
          desktopFrom={desktopImageFrom}
        />
      </div>

      <div
        className={cn(
          'absolute left-0 w-full leading-normal',
          CATEGORY_HERO_CTA_BOTTOM_CLASS,
          PAGE_PADDING_X_CLASS,
        )}
      >
        <div className={cn('flex flex-col items-start', CATEGORY_HERO_CTA_GAP_CLASS)}>
          <h2 className={CATEGORY_HERO_CTA_TITLE_CLASS}>
            {title}
          </h2>

          <Link
            href={link}
            className={cn(
              CATEGORY_HERO_CTA_BUTTON_SIZE_CLASS,
              CATEGORY_HERO_CTA_BUTTON_TEXT_CLASS,
              'bg-white text-brand-dark rounded-full',
              'hover:bg-gray-100 transition-[background-color] duration-200',
              'shadow-md select-none',
            )}
          >
            Mua ngay
          </Link>
        </div>
      </div>
    </section>
  );
}
