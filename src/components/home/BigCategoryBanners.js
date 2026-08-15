import Image from 'next/image';
import Link from 'next/link';
import PageContainer from '@/components/common/PageContainer';
import { cn } from '@/lib/utils';
import { BIG_CATEGORY_BANNER_ASPECT_CLASS, BIG_CATEGORY_BANNER_IMAGE_SIZES, BIG_CATEGORY_BANNERS_INNER_GAP_CLASS, BIG_CATEGORY_BANNERS_SECTION_CLASS, BANNER_CTA_BUTTON_SIZE_CLASS, BANNER_CTA_BUTTON_TEXT_CLASS, BANNER_CTA_CARD_OVERLAY_PADDING_CLASS, BANNER_CTA_OVERLAY_GAP_CLASS, BANNER_CTA_TITLE_CLASS } from '@/lib/shared/breakpoints';

/**
 * @typedef {import('@/lib/banners/bigCategoryFallback').BigCategoryBanner} BigCategoryBanner
 */

function BannerItem({ banner }) {
  return (
    <Link
      href={banner.href}
      aria-label={`Xem danh mục ${banner.title}`}
      className={`group relative block overflow-hidden rounded-2xl
        w-full flex-shrink-0 ${BIG_CATEGORY_BANNER_ASPECT_CLASS}`}
    >
      <Image
        src={banner.img}
        alt={banner.imgAlt}
        fill
        sizes={BIG_CATEGORY_BANNER_IMAGE_SIZES}
        quality={85}
        className="object-cover transition-transform duration-500 group-hover:scale-105"
      />

      <div
        className="absolute inset-0 bg-gradient-to-t from-black/60 via-black/10 to-transparent"
        aria-hidden="true"
      />

      <div className={cn('absolute bottom-0 left-0 flex flex-col items-start', BANNER_CTA_CARD_OVERLAY_PADDING_CLASS, BANNER_CTA_OVERLAY_GAP_CLASS)}>
        <h2 className={BANNER_CTA_TITLE_CLASS}>
          {banner.title}
        </h2>

        <span
          className={cn(
            BANNER_CTA_BUTTON_SIZE_CLASS,
            BANNER_CTA_BUTTON_TEXT_CLASS,
            'bg-brand-light text-brand-dark',
            'rounded-full',
            'transition-transform duration-200 group-hover:scale-105',
            'shadow-sm select-none',
          )}
        >
          Mua ngay
        </span>
      </div>
    </Link>
  );
}

/**
 * 2 banner danh mục lớn trang chủ — nhận data từ Server Component cha.
 *
 * @param {{ banners: BigCategoryBanner[] }} props
 */
export default function BigCategoryBanners({ banners = [] }) {
  if (!banners.length) return null;

  return (
    <section
      aria-label="Danh mục nổi bật"
      className={BIG_CATEGORY_BANNERS_SECTION_CLASS}
    >
      <PageContainer>
        <div className={cn('flex flex-col lg:grid lg:grid-cols-2', BIG_CATEGORY_BANNERS_INNER_GAP_CLASS)}>
          {banners.map((banner) => (
            <BannerItem key={banner.id} banner={banner} />
          ))}
        </div>
      </PageContainer>
    </section>
  );
}
