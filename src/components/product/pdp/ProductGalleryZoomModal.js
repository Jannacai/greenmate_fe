'use client';

import Image from 'next/image';
import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { IconChevronLeft, IconChevronRight, IconClose } from '@/components/product/pdp/PdpIcons';
import { PDP_MAIN_IMAGE_HEIGHT_PX, PDP_MAIN_IMAGE_WIDTH_PX } from '@/lib/shared/breakpoints';
import { cn } from '@/lib/utils';

const ZOOM_MS = 420;
const ZOOM_EASE = 'cubic-bezier(0.33, 1, 0.68, 1)';
const BACKDROP_MS = 380;

/**
 * FLIP transform: ảnh zoom xuất phát từ khung gallery → giữa màn hình (và ngược lại khi đóng).
 *
 * @param {HTMLElement | null} originEl
 * @param {HTMLElement | null} targetEl
 * @returns {string | null}
 */
function getFlipTransform(originEl, targetEl) {
  if (!originEl || !targetEl) return null;

  const origin = originEl.getBoundingClientRect();
  const target = targetEl.getBoundingClientRect();
  if (!target.width || !target.height) return null;

  const scaleX = origin.width / target.width;
  const scaleY = origin.height / target.height;
  const originCx = origin.left + origin.width / 2;
  const originCy = origin.top + origin.height / 2;
  const targetCx = target.left + target.width / 2;
  const targetCy = target.top + target.height / 2;

  return `translate(${originCx - targetCx}px, ${originCy - targetCy}px) scale(${scaleX}, ${scaleY})`;
}

/**
 * Lightbox phóng to ảnh PDP — chuyển trạng thái nhẹ nhàng kiểu Coolmate (FLIP từ ảnh gallery).
 *
 * @param {{
 *   open: boolean,
 *   onClose: () => void,
 *   originRef: React.RefObject<HTMLElement | null>,
 *   images: string[],
 *   activeIndex: number,
 *   onPrev: () => void,
 *   onNext: () => void,
 *   onSelectIndex: (index: number) => void,
 *   productName: string,
 * }} props
 */
export default function ProductGalleryZoomModal({
  open,
  onClose,
  originRef,
  images,
  activeIndex,
  onPrev,
  onNext,
  onSelectIndex,
  productName,
}) {
  const imageRef = useRef(null);
  const [mounted, setMounted] = useState(false);
  const [backdropVisible, setBackdropVisible] = useState(false);
  const [controlsVisible, setControlsVisible] = useState(false);
  const [imageStyle, setImageStyle] = useState({
    transform: 'scale(0.96)',
    opacity: 0,
    transition: 'none',
  });

  const hasMultiple = images.length > 1;
  const activeImage = images[activeIndex] ?? images[0];

  const applyOpenState = useCallback(() => {
    const flip = getFlipTransform(originRef.current, imageRef.current);

    setImageStyle({
      transform: flip ?? 'scale(0.96)',
      opacity: flip ? 0.72 : 0,
      transition: 'none',
    });
    setBackdropVisible(false);
    setControlsVisible(false);

    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        setBackdropVisible(true);
        setControlsVisible(true);
        setImageStyle({
          transform: 'translate(0, 0) scale(1)',
          opacity: 1,
          transition: `transform ${ZOOM_MS}ms ${ZOOM_EASE}, opacity ${ZOOM_MS}ms ${ZOOM_EASE}`,
        });
      });
    });
  }, [originRef]);

  const applyCloseState = useCallback(() => {
    const flip = getFlipTransform(originRef.current, imageRef.current);

    setBackdropVisible(false);
    setControlsVisible(false);
    setImageStyle({
      transform: flip ?? 'scale(0.96)',
      opacity: flip ? 0.72 : 0,
      transition: `transform ${ZOOM_MS}ms ${ZOOM_EASE}, opacity ${ZOOM_MS}ms ${ZOOM_EASE}`,
    });
  }, [originRef]);

  useEffect(() => {
    if (open) {
      setMounted(true);
      return undefined;
    }

    if (mounted) {
      applyCloseState();
      const timer = window.setTimeout(() => setMounted(false), ZOOM_MS + 40);
      return () => window.clearTimeout(timer);
    }

    return undefined;
  }, [open, mounted, applyCloseState]);

  useLayoutEffect(() => {
    if (!mounted || !open) return;
    applyOpenState();
  }, [mounted, open, applyOpenState]);

  useEffect(() => {
    if (!mounted) return undefined;

    document.body.style.overflow = 'hidden';

    const onKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
      if (e.key === 'ArrowLeft' && hasMultiple) onPrev();
      if (e.key === 'ArrowRight' && hasMultiple) onNext();
    };

    window.addEventListener('keydown', onKeyDown);

    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [mounted, onClose, onPrev, onNext, hasMultiple]);

  if (!mounted || !activeImage) return null;

  const content = (
    <div
      className="fixed inset-0 z-[200]"
      role="dialog"
      aria-modal="true"
      aria-label="Ảnh phóng to sản phẩm"
      onClick={onClose}
    >
      <div
        className={cn(
          'absolute inset-0 bg-black/85 motion-reduce:transition-none',
          backdropVisible ? 'opacity-100' : 'opacity-0',
        )}
        style={{
          transitionProperty: 'opacity',
          transitionDuration: `${BACKDROP_MS}ms`,
          transitionTimingFunction: ZOOM_EASE,
        }}
        aria-hidden
      />

      <button
        type="button"
        aria-label="Đóng"
        onClick={(e) => {
          e.stopPropagation();
          onClose();
        }}
        className={cn(
          'absolute top-4 right-4 z-20 flex h-10 w-10 items-center justify-center rounded-full',
          'bg-white/10 text-white hover:bg-white/20 motion-reduce:transition-none',
          controlsVisible ? 'opacity-100' : 'opacity-0',
        )}
        style={{
          transitionProperty: 'opacity, transform',
          transitionDuration: '280ms',
          transitionTimingFunction: ZOOM_EASE,
          transitionDelay: controlsVisible ? '100ms' : '0ms',
        }}
      >
        <IconClose className="h-5 w-5" />
      </button>

      {hasMultiple && (
        <>
          <button
            type="button"
            aria-label="Ảnh trước"
            onClick={(e) => {
              e.stopPropagation();
              onPrev();
            }}
            className={cn(
              'absolute left-3 top-1/2 z-20 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full',
              'bg-white/15 text-white hover:bg-white/25 motion-reduce:transition-none',
              controlsVisible ? 'opacity-100' : 'opacity-0',
            )}
            style={{
              transitionProperty: 'opacity',
              transitionDuration: '280ms',
              transitionTimingFunction: ZOOM_EASE,
              transitionDelay: controlsVisible ? '120ms' : '0ms',
            }}
          >
            <IconChevronLeft className="h-6 w-6" />
          </button>
          <button
            type="button"
            aria-label="Ảnh sau"
            onClick={(e) => {
              e.stopPropagation();
              onNext();
            }}
            className={cn(
              'absolute right-3 top-1/2 z-20 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full',
              'bg-white/15 text-white hover:bg-white/25 motion-reduce:transition-none',
              controlsVisible ? 'opacity-100' : 'opacity-0',
            )}
            style={{
              transitionProperty: 'opacity',
              transitionDuration: '280ms',
              transitionTimingFunction: ZOOM_EASE,
              transitionDelay: controlsVisible ? '120ms' : '0ms',
            }}
          >
            <IconChevronRight className="h-6 w-6" />
          </button>
        </>
      )}

      <div className="pointer-events-none relative z-10 flex h-full w-full items-center justify-center">
        <div
          ref={imageRef}
          className="pointer-events-auto will-change-transform"
          style={imageStyle}
          onClick={(e) => e.stopPropagation()}
        >
          <Image
            src={activeImage}
            alt={productName}
            width={PDP_MAIN_IMAGE_WIDTH_PX}
            height={PDP_MAIN_IMAGE_HEIGHT_PX}
            sizes="100vh"
            quality={90}
            className="block h-[100vh] w-auto max-w-[100vw] object-contain"
            priority
          />
        </div>
      </div>

      {hasMultiple && (
        <div
          className={cn(
            'absolute bottom-4 left-1/2 z-20 flex max-w-[min(92vw,640px)] -translate-x-1/2 gap-2',
            'overflow-x-auto scrollbar-none px-2 py-1 motion-reduce:transition-none',
            controlsVisible ? 'opacity-100' : 'opacity-0',
          )}
          style={{
            transitionProperty: 'opacity',
            transitionDuration: '300ms',
            transitionTimingFunction: ZOOM_EASE,
            transitionDelay: controlsVisible ? '140ms' : '0ms',
          }}
          onClick={(e) => e.stopPropagation()}
        >
          {images.map((src, idx) => (
            <button
              key={`zoom-thumb-${src}-${idx}`}
              type="button"
              aria-label={`Ảnh ${idx + 1}`}
              aria-current={idx === activeIndex}
              onClick={() => onSelectIndex(idx)}
              className={cn(
                'relative h-12 w-12 shrink-0 overflow-hidden rounded-md border-2 transition-colors md:h-14 md:w-14',
                idx === activeIndex ? 'border-white' : 'border-white/30 hover:border-white/60',
              )}
            >
              <Image
                src={src}
                alt=""
                fill
                sizes="56px"
                quality={85}
                className="object-cover"
              />
            </button>
          ))}
        </div>
      )}
    </div>
  );

  return typeof document !== 'undefined' ? createPortal(content, document.body) : null;
}
