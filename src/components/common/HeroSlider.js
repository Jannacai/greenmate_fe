'use client';

import { useRef, useCallback, useState } from 'react';
import Link from 'next/link';
import { Swiper, SwiperSlide } from 'swiper/react';
import { Autoplay, A11y } from 'swiper/modules';
import HeroDualImage from '@/components/common/HeroDualImage';
import { cn } from '@/lib/utils';
import {
  getHeroImageSpec,
  HERO_NAV_BTN_BASE_CLASS,
  HERO_NAV_BTN_INTERACTIVE_CLASS,
  HERO_NAV_BTN_NEXT_POSITION_CLASS,
  HERO_NAV_BTN_PREV_POSITION_CLASS,
} from '@/lib/shared/breakpoints';
import 'swiper/css';

const AUTO_PLAY_DELAY = 5000;

function IconArrowLeft() {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none"
      stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"
      aria-hidden="true">
      <line x1="19" y1="12" x2="5" y2="12" />
      <polyline points="11 18 5 12 11 6" />
    </svg>
  );
}
function IconArrowRight() {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none"
      stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"
      aria-hidden="true">
      <line x1="5" y1="12" x2="19" y2="12" />
      <polyline points="13 6 19 12 13 18" />
    </svg>
  );
}

function SlideImage({ slide, index, placement = 'home_hero' }) {
  const isFirst = index === 0;
  const alt = slide.alt || `GreenMate banner ${index + 1}`;
  const spec = getHeroImageSpec(placement);

  const image = (
    <HeroDualImage
      mobileImg={slide.mobileImg}
      desktopImg={slide.desktopImg}
      alt={alt}
      mobileW={spec.mobile.w}
      mobileH={spec.mobile.h}
      desktopW={spec.desktop.w}
      desktopH={spec.desktop.h}
      priority={isFirst}
      mode="cover"
    />
  );

  if (!slide.href) return image;

  return (
    <Link
      href={slide.href}
      className="block w-full h-full leading-[0]"
      aria-label={alt}
      draggable={false}
    >
      {image}
    </Link>
  );
}

export default function HeroSlider({ images = [], onReady, placement = 'home_hero' }) {
  const swiperRef = useRef(null);
  const [activeIndex, setActiveIndex] = useState(0);

  const handleSwiper = useCallback((swiper) => {
    swiperRef.current = swiper;
    swiper.on('slideChange', () => setActiveIndex(swiper.realIndex));
    onReady?.();
  }, [onReady]);

  const canAutoplay = images.length > 1;

  if (!images.length) return null;

  return (
    <section
      className="relative w-full h-full overflow-hidden group/slider leading-[0]"
      aria-label="Banner trang chủ"
    >
      <Swiper
        onSwiper={handleSwiper}
        modules={[Autoplay, A11y]}
        loop={canAutoplay}
        grabCursor
        slidesPerView={1}
        autoplay={canAutoplay ? {
          delay: AUTO_PLAY_DELAY,
          disableOnInteraction: false,
          pauseOnMouseEnter: true,
        } : false}
        a11y={{ prevSlideMessage: 'Slide trước', nextSlideMessage: 'Slide tiếp theo' }}
        className="w-full h-full"
      >
        {images.map((slide, index) => (
          <SwiperSlide key={slide.id} className="!h-full leading-[0]">
            <SlideImage slide={slide} index={index} placement={placement} />
          </SwiperSlide>
        ))}
      </Swiper>

      <button
        type="button"
        aria-label="Slide trước"
        onClick={() => swiperRef.current?.slidePrev()}
        className={cn(
          HERO_NAV_BTN_BASE_CLASS,
          HERO_NAV_BTN_PREV_POSITION_CLASS,
          HERO_NAV_BTN_INTERACTIVE_CLASS,
        )}
      >
        <IconArrowLeft />
      </button>

      <button
        type="button"
        aria-label="Slide tiếp theo"
        onClick={() => swiperRef.current?.slideNext()}
        className={cn(
          HERO_NAV_BTN_BASE_CLASS,
          HERO_NAV_BTN_NEXT_POSITION_CLASS,
          HERO_NAV_BTN_INTERACTIVE_CLASS,
        )}
      >
        <IconArrowRight />
      </button>

      <DotIndicator
        active={activeIndex}
        total={images.length}
        onDotClick={(i) => swiperRef.current?.slideToLoop(i)}
      />
    </section>
  );
}

function DotIndicator({ active, total, onDotClick }) {
  return (
    <div
      role="tablist"
      aria-label="Chọn slide"
      className="absolute bottom-4 lg:bottom-8 left-1/2 -translate-x-1/2 z-20 flex items-center gap-2.5"
    >
      {Array.from({ length: total }).map((_, i) => (
        <button
          key={i}
          type="button"
          role="tab"
          aria-selected={i === active}
          aria-label={`Chuyển đến slide ${i + 1}`}
          onClick={() => onDotClick(i)}
          className={`rounded-full flex-shrink-0 border-0 p-0 transition-[width,background-color] duration-300
            ${i === active ? 'w-6 h-2.5 bg-white' : 'w-2.5 h-2.5 bg-white/50 hover:bg-white/75'}`}
        />
      ))}
    </div>
  );
}
