'use client';

import dynamic from 'next/dynamic';
import Image from 'next/image';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import PdpVideoThumb from '@/components/product/pdp/PdpVideoThumb';
import {
  IconChevronDown,
  IconChevronLeft,
  IconChevronRight,
  IconZoomIn,
} from '@/components/product/pdp/PdpIcons';
import ProductVoucherStrip from '@/components/product/ProductVoucherStrip';
import {
  PDP_GALLERY_INNER_ROW_CLASS,
  PDP_GALLERY_NAV_BTN_CLASS,
  PDP_GALLERY_NAV_BTN_ICON_CLASS,
  PDP_GALLERY_NAV_ROW_CLASS,
  PDP_GALLERY_NAV_VOUCHER_STACK_GAP_CLASS,
} from '@/lib/shared/breakpoints';
import {
  countSkuGalleryMediaItems,
  isSkuGalleryVideoIndex,
  pickGalleryPosterImage,
  skuGalleryMediaIndexToImageIndex,
} from '@/lib/products/productGalleryMedia';
import { cn } from '@/lib/utils';
import {
  PDP_GALLERY_THUMB_GAP_CLASS,
  PDP_GALLERY_WRAP_CLASS,
  PDP_MAIN_IMAGE_CLASS,
  PDP_MAIN_IMAGE_CONTAINER_CLASS,
  PDP_MAIN_IMAGE_ROUNDED_CLASS,
  PDP_MAIN_IMAGE_SIZES,
  PDP_MAIN_IMAGE_WRAP_CLASS,
  PDP_THUMB_COLUMN_MAX_H_CLASS,
  PDP_THUMB_DESKTOP_COLUMN_CLASS,
  PDP_THUMB_DESKTOP_COLUMN_WRAPPER_CLASS,
  PDP_THUMB_DESKTOP_LIST_MAX_HEIGHT_RATIO,
  PDP_THUMB_DESKTOP_SCROLL_LIST_CLASS,
  PDP_THUMB_SCROLL_DOWN_BTN_CLASS,
  PDP_THUMB_SIZE_PX,
  PDP_THUMB_DESKTOP_ITEM_CLASS,
  PDP_THUMB_MOBILE_COLUMN_CLASS,
  PDP_THUMB_MOBILE_COLUMN_WRAPPER_CLASS,
  PDP_THUMB_MOBILE_ITEM_CLASS,
  PDP_THUMB_MOBILE_SCROLL_DOWN_BTN_CLASS,
  PDP_THUMB_MOBILE_SCROLL_LIST_CLASS,
  PDP_THUMB_SIZES,
} from '@/lib/shared/breakpoints';

const PdpGalleryVideoPlayer = dynamic(
  () => import('@/components/product/pdp/PdpGalleryVideoPlayer'),
  { ssr: false, loading: () => null },
);

const ProductGalleryZoomModal = dynamic(
  () => import('@/components/product/pdp/ProductGalleryZoomModal'),
  { ssr: false, loading: () => null },
);

/**
 * Gallery PDP kiểu Coolmate:
 * - Video SKU (nếu có) ở đầu list thumbnail
 * - Desktop: thumbnails dọc trái + ảnh/video chính + strip voucher
 * - Mobile/iPad: overlay thumbnails + prev/next
 *
 * @param {{
 *   images: string[],
 *   videoUrl?: string | null,
 *   productName: string,
 *   voucher?: { code?: string, text?: string } | null,
 * }} props
 */
export default function ProductGallery({
  images,
  videoUrl = null,
  productName,
  voucher = null,
  overlay = false,
}) {
  const galleryImages = useMemo(
    () => (images.length ? images : ['/images/placeholder-product.jpg']),
    [images],
  );
  const videoPosterImage = useMemo(
    () => pickGalleryPosterImage(galleryImages),
    [galleryImages],
  );

  const mediaKey = `${videoUrl ?? ''}|${galleryImages.join('|')}`;
  const mediaCount = countSkuGalleryMediaItems(videoUrl, galleryImages);
  const hasMultiple = mediaCount > 1;
  const showThumbList = Boolean(videoUrl) || hasMultiple;
  const hasVoucherStrip = Boolean(voucher);

  const [activeIndex, setActiveIndex] = useState(0);
  const [zoomOpen, setZoomOpen] = useState(false);
  const [videoPlaying, setVideoPlaying] = useState(false);
  const mainImageRef = useRef(null);
  const videoPlayerRef = useRef(null);
  const desktopThumbListRef = useRef(null);
  const mobileThumbListRef = useRef(null);
  const [canScrollDesktopThumbsDown, setCanScrollDesktopThumbsDown] = useState(false);
  const [canScrollMobileThumbsDown, setCanScrollMobileThumbsDown] = useState(false);
  /** Desktop — list thumb tối đa 2/5 chiều cao ảnh chính, scroll trong khung */
  const [desktopThumbListMaxHeight, setDesktopThumbListMaxHeight] = useState(null);

  const updateThumbScrollState = useCallback(() => {
    const mainEl = mainImageRef.current;
    if (mainEl) {
      setDesktopThumbListMaxHeight(
        Math.round(mainEl.offsetHeight * PDP_THUMB_DESKTOP_LIST_MAX_HEIGHT_RATIO),
      );
    }

    const syncList = (el, setCanScroll) => {
      if (!el) {
        setCanScroll(false);
        return;
      }
      const hasOverflow = el.scrollHeight > el.clientHeight + 1;
      const atBottom = el.scrollTop + el.clientHeight >= el.scrollHeight - 1;
      setCanScroll(hasOverflow && !atBottom);
    };

    syncList(desktopThumbListRef.current, setCanScrollDesktopThumbsDown);
    syncList(mobileThumbListRef.current, setCanScrollMobileThumbsDown);
  }, []);

  const scrollDesktopThumbsDown = useCallback(() => {
    const el = desktopThumbListRef.current;
    if (!el) return;
    const thumbStep = PDP_THUMB_SIZE_PX + 6;
    el.scrollBy({ top: thumbStep * 2, behavior: 'smooth' });
  }, []);

  const scrollMobileThumbsDown = useCallback(() => {
    const el = mobileThumbListRef.current;
    if (!el) return;
    const thumbStep = PDP_THUMB_SIZE_PX + 6;
    el.scrollBy({ top: thumbStep * 2, behavior: 'smooth' });
  }, []);

  useEffect(() => {
    setActiveIndex(0);
    setZoomOpen(false);
    setVideoPlaying(false);
  }, [mediaKey]);

  useEffect(() => {
    updateThumbScrollState();
    const desktopEl = desktopThumbListRef.current;
    const mobileEl = mobileThumbListRef.current;
    const mainEl = mainImageRef.current;
    const observed = [desktopEl, mobileEl, mainEl].filter(Boolean);
    if (!observed.length) return undefined;

    const onScroll = () => updateThumbScrollState();
    const resizeObserver = new ResizeObserver(updateThumbScrollState);

    observed.forEach((el) => {
      el.addEventListener('scroll', onScroll, { passive: true });
      resizeObserver.observe(el);
    });

    return () => {
      observed.forEach((el) => {
        el.removeEventListener('scroll', onScroll);
      });
      resizeObserver.disconnect();
    };
  }, [mediaKey, mediaCount, updateThumbScrollState]);

  const showingVideo = isSkuGalleryVideoIndex(activeIndex, videoUrl);
  const imageIndex = skuGalleryMediaIndexToImageIndex(activeIndex, videoUrl);
  const activeImage = galleryImages[imageIndex] ?? galleryImages[0];

  const goPrev = useCallback(() => {
    setActiveIndex((i) => (i <= 0 ? mediaCount - 1 : i - 1));
  }, [mediaCount]);

  const goNext = useCallback(() => {
    setActiveIndex((i) => (i >= mediaCount - 1 ? 0 : i + 1));
  }, [mediaCount]);

  const handleVideoPlayingChange = useCallback((playing) => {
    setVideoPlaying(playing);
  }, []);

  const handleVideoThumbClick = useCallback(() => {
    if (activeIndex === 0 && videoUrl) {
      videoPlayerRef.current?.toggle();
      return;
    }
    setActiveIndex(0);
  }, [activeIndex, videoUrl]);

  const renderVideoThumb = ({ mobile = false } = {}) => (
    <PdpVideoThumb
      videoUrl={videoUrl}
      fallbackPoster={videoPosterImage}
      isActive={activeIndex === 0}
      isPlaying={videoPlaying}
      onClick={handleVideoThumbClick}
      desktop={!mobile}
      className={mobile ? undefined : PDP_THUMB_DESKTOP_ITEM_CLASS}
    />
  );

  const renderImageThumb = (src, idx, { mobile = false } = {}) => {
    const mediaIndex = idx + (videoUrl ? 1 : 0);
    const isActive = mediaIndex === activeIndex;

    return (
      <button
        key={`${mobile ? 'm' : 'd'}-${src}-${idx}`}
        type="button"
        role="tab"
        aria-selected={isActive}
        aria-label={`Ảnh ${idx + 1}`}
        onClick={() => setActiveIndex(mediaIndex)}
        className={cn(
          'relative overflow-hidden shrink-0 border-2 transition-colors duration-150 bg-brand-light',
          mobile
            ? cn('rounded-md', PDP_THUMB_MOBILE_ITEM_CLASS)
            : cn('rounded-md', PDP_THUMB_DESKTOP_ITEM_CLASS),
          isActive
            ? 'border-brand-primary'
            : mobile
              ? 'border-white/80'
              : 'border-transparent hover:border-gray-300',
        )}
      >
        <Image
          src={src}
          alt=""
          fill
          sizes={PDP_THUMB_SIZES}
          quality={85}
          className="object-cover"
        />
      </button>
    );
  };

  return (
    <div className={cn('w-full min-w-0', PDP_GALLERY_WRAP_CLASS)}>
      <div className={cn('flex gap-3', PDP_GALLERY_THUMB_GAP_CLASS, PDP_GALLERY_INNER_ROW_CLASS)}>
        {showThumbList && (
          <div className={PDP_THUMB_DESKTOP_COLUMN_WRAPPER_CLASS}>
            <div
              ref={desktopThumbListRef}
              className={cn(
                PDP_THUMB_DESKTOP_SCROLL_LIST_CLASS,
                PDP_THUMB_DESKTOP_COLUMN_CLASS,
                PDP_THUMB_COLUMN_MAX_H_CLASS,
              )}
              style={desktopThumbListMaxHeight ? { maxHeight: desktopThumbListMaxHeight } : undefined}
              role="tablist"
              aria-label="Ảnh và video sản phẩm"
            >
              {videoUrl && renderVideoThumb()}
              {galleryImages.map((src, idx) => renderImageThumb(src, idx))}
            </div>
            {canScrollDesktopThumbsDown ? (
              <button
                type="button"
                aria-label="Xem thêm ảnh"
                onClick={scrollDesktopThumbsDown}
                className={PDP_THUMB_SCROLL_DOWN_BTN_CLASS}
              >
                <IconChevronDown className="w-5 h-5" />
              </button>
            ) : null}
          </div>
        )}

        <div className={PDP_MAIN_IMAGE_WRAP_CLASS}>
          <div
            ref={mainImageRef}
            className={cn(
              PDP_MAIN_IMAGE_CONTAINER_CLASS,
              PDP_MAIN_IMAGE_ROUNDED_CLASS,
              PDP_MAIN_IMAGE_CLASS,
            )}
          >
            {showingVideo && videoUrl ? (
              <PdpGalleryVideoPlayer
                ref={videoPlayerRef}
                src={videoUrl}
                fallbackPoster={videoPosterImage}
                active
                onPlayingChange={handleVideoPlayingChange}
              />
            ) : (
              <>
                <Image
                  src={activeImage}
                  alt={productName}
                  fill
                  priority={!overlay}
                  sizes={PDP_MAIN_IMAGE_SIZES}
                  quality={90}
                  className="object-cover pointer-events-none"
                />

                <button
                  type="button"
                  aria-label="Phóng to ảnh"
                  onClick={() => setZoomOpen(true)}
                  className="absolute inset-0 z-[1] cursor-zoom-in group"
                >
                  <span
                    className="absolute top-3 right-3 w-9 h-9 rounded-full bg-black/35 text-white flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-150 pointer-events-none lg:flex hidden"
                    aria-hidden
                  >
                    <IconZoomIn className="w-4 h-4" />
                  </span>
                </button>
              </>
            )}

            {hasVoucherStrip ? (
              <div
                className={cn(
                  'absolute inset-x-0 bottom-0 z-20 flex flex-col items-end pointer-events-none',
                  PDP_GALLERY_NAV_VOUCHER_STACK_GAP_CLASS,
                )}
              >
                {showThumbList && (
                  <div className={PDP_GALLERY_NAV_ROW_CLASS}>
                    <button
                      type="button"
                      aria-label="Ảnh trước"
                      onClick={goPrev}
                      className={PDP_GALLERY_NAV_BTN_CLASS}
                    >
                      <IconChevronLeft className={PDP_GALLERY_NAV_BTN_ICON_CLASS} />
                    </button>
                    <button
                      type="button"
                      aria-label="Ảnh sau"
                      onClick={goNext}
                      className={PDP_GALLERY_NAV_BTN_CLASS}
                    >
                      <IconChevronRight className={PDP_GALLERY_NAV_BTN_ICON_CLASS} />
                    </button>
                  </div>
                )}
                <div className="w-full pointer-events-auto">
                  <ProductVoucherStrip voucher={voucher} variant="pdp" layout="stack" />
                </div>
              </div>
            ) : (
              <>
                <ProductVoucherStrip voucher={voucher} variant="pdp" />
                {showThumbList && (
                  <div
                    className={cn(
                      'absolute right-3 flex gap-2 z-20',
                      showingVideo ? 'bottom-14' : 'bottom-3',
                    )}
                  >
                    <button
                      type="button"
                      aria-label="Ảnh trước"
                      onClick={goPrev}
                      className={PDP_GALLERY_NAV_BTN_CLASS}
                    >
                      <IconChevronLeft className={PDP_GALLERY_NAV_BTN_ICON_CLASS} />
                    </button>
                    <button
                      type="button"
                      aria-label="Ảnh sau"
                      onClick={goNext}
                      className={PDP_GALLERY_NAV_BTN_CLASS}
                    >
                      <IconChevronRight className={PDP_GALLERY_NAV_BTN_ICON_CLASS} />
                    </button>
                  </div>
                )}
              </>
            )}

            {showThumbList && (
              <div className={PDP_THUMB_MOBILE_COLUMN_WRAPPER_CLASS}>
                <div
                  ref={mobileThumbListRef}
                  className={cn(
                    PDP_THUMB_MOBILE_SCROLL_LIST_CLASS,
                    PDP_THUMB_MOBILE_COLUMN_CLASS,
                  )}
                  role="tablist"
                  aria-label="Ảnh và video sản phẩm"
                >
                  {videoUrl && renderVideoThumb({ mobile: true })}
                  {galleryImages.map((src, idx) => renderImageThumb(src, idx, { mobile: true }))}
                </div>
                {canScrollMobileThumbsDown ? (
                  <button
                    type="button"
                    aria-label="Xem thêm ảnh"
                    onClick={scrollMobileThumbsDown}
                    className={PDP_THUMB_MOBILE_SCROLL_DOWN_BTN_CLASS}
                  >
                    <IconChevronDown className="w-5 h-5" />
                  </button>
                ) : null}
              </div>
            )}
          </div>
        </div>
      </div>

      {zoomOpen ? (
        <ProductGalleryZoomModal
          open={zoomOpen}
          onClose={() => setZoomOpen(false)}
          originRef={mainImageRef}
          images={galleryImages}
          activeIndex={imageIndex}
          onPrev={() => {
            const next = imageIndex <= 0 ? galleryImages.length - 1 : imageIndex - 1;
            setActiveIndex(next + (videoUrl ? 1 : 0));
          }}
          onNext={() => {
            const next = imageIndex >= galleryImages.length - 1 ? 0 : imageIndex + 1;
            setActiveIndex(next + (videoUrl ? 1 : 0));
          }}
          onSelectIndex={(idx) => setActiveIndex(idx + (videoUrl ? 1 : 0))}
          productName={productName}
        />
      ) : null}
    </div>
  );
}
