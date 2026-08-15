import Link from 'next/link';
import ProductCardStatic from '@/components/product/ProductCardStatic';
import ProductSliderNavStatic from '@/components/product/ProductSliderNavStatic';
import PageContainer from '@/components/common/PageContainer';
import { cn } from '@/lib/utils';
import {
  PRODUCT_SLIDER_COL_CLASS,
  PRODUCT_SLIDER_GAP_CLASS,
  PRODUCT_SLIDER_HEADER_TITLE_CLASS,
  PRODUCT_SLIDER_IPAD_COL_CLASS,
  PRODUCT_SLIDER_IPAD_ONLY_CLASS,
  PRODUCT_SLIDER_NAV_WRAP_CLASS,
  PRODUCT_SLIDER_PHONE_ONLY_CLASS,
  PRODUCT_SLIDER_SECTION_GAP_CLASS,
  PRODUCT_SLIDER_VIEW_MORE_BUTTON_CLASS,
  PRODUCT_SLIDER_VIEW_MORE_LINK_CLASS,
} from '@/lib/shared/breakpoints';

/**
 * Hàng sản phẩm SSR — khớp ProductSlider client.
 * Phone (<768): grid 2 cột + XEM THÊM · iPad: carousel 3 card · Desktop: 4 card.
 */
export default function ProductSliderStatic({
  title,
  link,
  products = [],
  showHeader = true,
  headerSlot = null,
  ariaLabel,
  sectionGapClass = PRODUCT_SLIDER_SECTION_GAP_CLASS,
}) {
  if (!products.length) return null;

  const visible = products.slice(0, 10);
  const sectionHeader = headerSlot ?? (showHeader && title ? (
    <div className="flex items-center justify-between">
      <h2 className={PRODUCT_SLIDER_HEADER_TITLE_CLASS}>{title}</h2>
      <Link href={link} className={PRODUCT_SLIDER_VIEW_MORE_LINK_CLASS}>
        Xem thêm →
      </Link>
    </div>
  ) : null);
  const sliderAriaLabel = ariaLabel ?? (title ? `Slider sản phẩm ${title}` : 'Slider sản phẩm');

  return (
    <section aria-label={sliderAriaLabel}>
      <PageContainer>
        <div className={cn('flex flex-col', sectionGapClass)}>
          {sectionHeader}

          {/* Phone — grid 2 cột */}
          <div className={PRODUCT_SLIDER_PHONE_ONLY_CLASS}>
            <ul className={cn('grid grid-cols-2 list-none m-0 p-0', PRODUCT_SLIDER_GAP_CLASS)}>
              {visible.map((product, index) => (
                <li key={product._id}>
                  <ProductCardStatic product={product} priority={index < 2} />
                </li>
              ))}
            </ul>

            <div className="mt-5 flex justify-center">
              <Link
                href={link}
                className={PRODUCT_SLIDER_VIEW_MORE_BUTTON_CLASS}
              >
                XEM THÊM
              </Link>
            </div>
          </div>

          {/* iPad — hàng ngang 3 card + peek */}
          <div className={cn(PRODUCT_SLIDER_IPAD_ONLY_CLASS, PRODUCT_SLIDER_NAV_WRAP_CLASS)}>
            <ProductSliderNavStatic variant="ipad" />
            <ul className={cn('flex flex-row flex-nowrap overflow-hidden list-none m-0 p-0', PRODUCT_SLIDER_GAP_CLASS)}>
              {visible.map((product, index) => (
                <li key={product._id} className={PRODUCT_SLIDER_IPAD_COL_CLASS}>
                  <ProductCardStatic product={product} priority={index < 3} />
                </li>
              ))}
            </ul>
          </div>

          {/* Desktop */}
          <div className={cn('hidden lg:block', PRODUCT_SLIDER_NAV_WRAP_CLASS)}>
            <ProductSliderNavStatic variant="desktop" />
            <ul className={cn('flex flex-row flex-nowrap overflow-hidden list-none m-0 p-0', PRODUCT_SLIDER_GAP_CLASS)}>
              {visible.map((product, index) => (
                <li key={product._id} className={PRODUCT_SLIDER_COL_CLASS}>
                  <ProductCardStatic product={product} priority={index < 4} />
                </li>
              ))}
            </ul>
          </div>
        </div>
      </PageContainer>
    </section>
  );
}
