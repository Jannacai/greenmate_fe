'use client';

import { useRef } from 'react';
import Link from 'next/link';
import { Swiper, SwiperSlide } from 'swiper/react';
import 'swiper/css';

import ProductCard from '@/components/product/ProductCard';
import PageContainer from '@/components/common/PageContainer';
import { cn } from '@/lib/utils';
import {
  PRODUCT_SLIDER_COL_CLASS,
  PRODUCT_SLIDER_GAP_PX,
  PRODUCT_SLIDER_GAP_CLASS,
  PRODUCT_SLIDER_HEADER_TITLE_CLASS,
  PRODUCT_SLIDER_IPAD_COL_CLASS,
  PRODUCT_SLIDER_IPAD_ONLY_CLASS,
  PRODUCT_SLIDER_IPAD_SLIDE_WIDTH,
  PRODUCT_SLIDER_IPAD_SWIPER_CLASS,
  PRODUCT_SLIDER_PHONE_ONLY_CLASS,
  PRODUCT_SLIDER_NAV_WRAP_CLASS,
  PRODUCT_SLIDER_SECTION_GAP_CLASS,
  PRODUCT_SLIDER_VIEW_MORE_BUTTON_CLASS,
  PRODUCT_SLIDER_VIEW_MORE_LINK_CLASS,
  getProductSliderNavClasses,
} from '@/lib/shared/breakpoints';

/**
 * ProductSlider — Swiper carousel sản phẩm.
 *
 * Layout:
 *   Phone (<768)  : grid 2 cột + XEM THÊM
 *   iPad (768–1023): Swiper 3 card (slidesPerView auto)
 *   Desktop (lg+)  : Swiper 4 card, slidesPerGroup 2
 *
 * @param {'full' | 'ipad' | 'desktop'} [mode='full']
 */

function IconArrowLeft() {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none"
      stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"
      aria-hidden="true">
      <line x1="19" y1="12" x2="5" y2="12" />
      <polyline points="11 18 5 12 11 6" />
    </svg>
  );
}

function IconArrowRight() {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none"
      stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"
      aria-hidden="true">
      <line x1="5" y1="12" x2="19" y2="12" />
      <polyline points="13 6 19 12 13 18" />
    </svg>
  );
}

function SliderNavButtons({ swiperRef, variant = 'desktop' }) {
  const { top, prev, next } = getProductSliderNavClasses(variant);

  return (
    <>
      <button
        type="button"
        aria-label="Slide trước"
        onClick={() => swiperRef.current?.slidePrev()}
        className={cn(
          'flex absolute z-10 -translate-y-1/2',
          'items-center justify-center',
          'w-7 h-7 rounded-full',
          'bg-brand-primary border-0 p-0 shadow-md',
          'text-white hover:bg-brand-primary/85 transition-colors',
          top,
          prev,
        )}
      >
        <IconArrowLeft />
      </button>
      <button
        type="button"
        aria-label="Slide tiếp theo"
        onClick={() => swiperRef.current?.slideNext()}
        className={cn(
          'flex absolute z-10 -translate-y-1/2',
          'items-center justify-center',
          'w-7 h-7 rounded-full',
          'bg-brand-primary border-0 p-0 shadow-md',
          'text-white hover:bg-brand-primary/85 transition-colors',
          top,
          next,
        )}
      >
        <IconArrowRight />
      </button>
    </>
  );
}

function useSwiperReady(onReady, swiperRef) {
  return (swiper) => {
    swiperRef.current = swiper;
    const notifyReady = () => {
      requestAnimationFrame(() => {
        requestAnimationFrame(() => onReady?.());
      });
    };
    if (swiper.initialized) {
      notifyReady();
    } else {
      swiper.on('afterInit', notifyReady);
    }
  };
}

export default function ProductSlider({
  title,
  link,
  products = [],
  onReady,
  mode = 'full',
  showHeader = true,
  headerSlot = null,
  ariaLabel,
  sectionGapClass = PRODUCT_SLIDER_SECTION_GAP_CLASS,
}) {
  const ipadSwiperRef = useRef(null);
  const desktopSwiperRef = useRef(null);
  const onIpadSwiper = useSwiperReady(onReady, ipadSwiperRef);
  const onDesktopSwiper = useSwiperReady(onReady, desktopSwiperRef);

  if (!products.length) return null;

  const mobileProducts = products.slice(0, 10);
  const enableDesktopLoop = products.length > 4;
  const enableIpadLoop = products.length > 3;

  const ipadSlider = (
    <div className={cn(PRODUCT_SLIDER_IPAD_ONLY_CLASS, PRODUCT_SLIDER_NAV_WRAP_CLASS)}>
      <SliderNavButtons swiperRef={ipadSwiperRef} variant="ipad" />
      <Swiper
        onSwiper={onIpadSwiper}
        loop={enableIpadLoop}
        slidesPerView="auto"
        spaceBetween={PRODUCT_SLIDER_GAP_PX}
        className={cn('!overflow-hidden', PRODUCT_SLIDER_IPAD_SWIPER_CLASS)}
      >
        {products.map((product, index) => (
          <SwiperSlide
            key={product._id}
            className={cn('!h-auto', PRODUCT_SLIDER_IPAD_COL_CLASS)}
            style={{ width: PRODUCT_SLIDER_IPAD_SLIDE_WIDTH }}
          >
            <ProductCard product={product} priority={index < 3} />
          </SwiperSlide>
        ))}
      </Swiper>
    </div>
  );

  const desktopSlider = (
    <div className={cn('hidden lg:block', PRODUCT_SLIDER_NAV_WRAP_CLASS)}>
      <SliderNavButtons swiperRef={desktopSwiperRef} variant="desktop" />
      <Swiper
        onSwiper={onDesktopSwiper}
        loop={enableDesktopLoop}
        slidesPerView={4}
        slidesPerGroup={2}
        spaceBetween={PRODUCT_SLIDER_GAP_PX}
        className="!overflow-hidden"
      >
        {products.map((product, index) => (
          <SwiperSlide key={product._id} className={PRODUCT_SLIDER_COL_CLASS}>
            <ProductCard product={product} priority={index < 4} />
          </SwiperSlide>
        ))}
      </Swiper>
    </div>
  );

  const sectionHeader = headerSlot ?? (showHeader && title ? (
    <div className="flex items-center justify-between">
      <h2 className={PRODUCT_SLIDER_HEADER_TITLE_CLASS}>{title}</h2>
      <Link href={link} className={PRODUCT_SLIDER_VIEW_MORE_LINK_CLASS}>
        Xem thêm →
      </Link>
    </div>
  ) : null);

  const sliderAriaLabel = ariaLabel ?? (title ? `Slider sản phẩm ${title}` : 'Slider sản phẩm');

  if (mode === 'ipad') {
    return (
      <section aria-label={sliderAriaLabel}>
        <PageContainer>
          <div className={cn('flex flex-col', sectionGapClass)}>
            {sectionHeader}
            {ipadSlider}
          </div>
        </PageContainer>
      </section>
    );
  }

  if (mode === 'desktop') {
    return (
      <section aria-label={sliderAriaLabel}>
        <PageContainer>
          <div className={cn('flex flex-col', sectionGapClass)}>
            {sectionHeader}
            {desktopSlider}
          </div>
        </PageContainer>
      </section>
    );
  }

  return (
    <section aria-label={sliderAriaLabel}>
      <PageContainer>
        <div className={cn('flex flex-col', sectionGapClass)}>
          {sectionHeader}

          {/* Phone — grid 2 cột */}
          <div className={PRODUCT_SLIDER_PHONE_ONLY_CLASS}>
            <div className={cn('grid grid-cols-2', PRODUCT_SLIDER_GAP_CLASS)}>
              {mobileProducts.map((product, index) => (
                <ProductCard key={product._id} product={product} priority={index < 2} />
              ))}
            </div>

            <div className="mt-5 flex justify-center">
              <Link
                href={link}
                className={cn(
                  PRODUCT_SLIDER_VIEW_MORE_BUTTON_CLASS,
                  'hover:bg-brand-primary hover:border-brand-primary hover:text-white transition-all duration-200',
                )}
              >
                XEM THÊM
              </Link>
            </div>
          </div>

          {ipadSlider}
          {desktopSlider}
        </div>
      </PageContainer>
    </section>
  );
}
