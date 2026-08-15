'use client';
/* React Compiler + zustand portal — cần re-render khi successModal đổi */
'use no memo';

import Image from 'next/image';
import Link from 'next/link';
import { useCallback, useEffect, useSyncExternalStore } from 'react';
import { createPortal } from 'react-dom';
import { cn } from '@/lib/utils';
import { formatVnd } from '@/lib/mappers/cart';
import { useCartUiStore } from '@/stores/useCartUiStore';
import {
  CART_ADD_SUCCESS_TOAST_ENTER_CLASS,
  CART_ADD_SUCCESS_TOAST_IMAGE_SIZES,
  CART_ADD_SUCCESS_TOAST_IMAGE_SPEC,
  CART_ADD_SUCCESS_TOAST_NAME_CLASS,
  CART_ADD_SUCCESS_TOAST_ORIGINAL_PRICE_CLASS,
  CART_ADD_SUCCESS_TOAST_POSITION_CLASS,
  CART_ADD_SUCCESS_TOAST_PRICE_CLASS,
  CART_ADD_SUCCESS_TOAST_SHELL_CLASS,
  CART_ADD_SUCCESS_TOAST_TITLE_CLASS,
  CART_ADD_SUCCESS_TOAST_HEADER_CLASS,
  CART_ADD_SUCCESS_TOAST_BODY_CLASS,
  CART_ADD_SUCCESS_TOAST_VARIANT_CLASS,
  CART_ADD_SUCCESS_TOAST_CTA_CLASS,
  CART_ADD_SUCCESS_TOAST_CTA_WRAP_CLASS,
} from '@/lib/shared/breakpoints';

const AUTO_DISMISS_MS = 3000;

function subscribeNoop() {
  return () => {};
}

function useClientMounted() {
  return useSyncExternalStore(subscribeNoop, () => true, () => false);
}

function IconClose({ className }) {
  return (
    <svg
      width="16"
      height="16"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      aria-hidden="true"
      className={className}
    >
      <line x1="18" y1="6" x2="6" y2="18" />
      <line x1="6" y1="6" x2="18" y2="18" />
    </svg>
  );
}

function IconArrowRight() {
  return (
    <svg
      width="14"
      height="14"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <line x1="5" y1="12" x2="19" y2="12" />
      <polyline points="12 5 19 12 12 19" />
    </svg>
  );
}

/**
 * Toast thêm giỏ thành công — 350×220px, góc phải viewport, slide từ phải, tự ẩn 3s.
 */
export default function AddToCartSuccessModal() {
  const mounted = useClientMounted();
  const successModal = useCartUiStore((s) => s.successModal);
  const hideAddSuccess = useCartUiStore((s) => s.hideAddSuccess);

  const handleClose = useCallback(() => {
    hideAddSuccess();
  }, [hideAddSuccess]);

  useEffect(() => {
    if (!successModal) return undefined;

    const timer = window.setTimeout(() => {
      hideAddSuccess();
    }, AUTO_DISMISS_MS);

    const onKeyDown = (event) => {
      if (event.key === 'Escape') handleClose();
    };
    document.addEventListener('keydown', onKeyDown);

    return () => {
      window.clearTimeout(timer);
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [successModal?.shownAt, hideAddSuccess, handleClose, successModal]);

  if (!mounted || !successModal) return null;

  const hasSale = successModal.originalPrice != null
    && successModal.originalPrice > successModal.price;

  const content = (
    <div className={CART_ADD_SUCCESS_TOAST_POSITION_CLASS}>
      <div
        key={successModal.shownAt}
        role="status"
        aria-live="polite"
        aria-atomic="true"
        className={cn(
          CART_ADD_SUCCESS_TOAST_SHELL_CLASS,
          CART_ADD_SUCCESS_TOAST_ENTER_CLASS,
        )}
        onPointerDown={(event) => event.stopPropagation()}
      >
        <div className={CART_ADD_SUCCESS_TOAST_HEADER_CLASS}>
          <p className={CART_ADD_SUCCESS_TOAST_TITLE_CLASS}>
            Thêm vào giỏ hàng thành công
          </p>
          <button
            type="button"
            onClick={handleClose}
            aria-label="Đóng thông báo"
            className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-gray-400 hover:bg-gray-100 hover:text-brand-dark transition-colors"
          >
            <IconClose />
          </button>
        </div>

        <div className={CART_ADD_SUCCESS_TOAST_BODY_CLASS}>
          <div className={CART_ADD_SUCCESS_TOAST_IMAGE_SPEC.wrapperClass}>
            {successModal.image ? (
              <Image
                src={successModal.image}
                alt={successModal.name}
                fill
                sizes={CART_ADD_SUCCESS_TOAST_IMAGE_SIZES}
                quality={85}
                className="object-cover"
              />
            ) : (
              <div className="flex h-full w-full items-center justify-center text-[10px] text-gray-400">
                SP
              </div>
            )}
          </div>

          <div className="min-w-0 flex-1">
            <p className={CART_ADD_SUCCESS_TOAST_NAME_CLASS}>
              {successModal.name}
            </p>
            {successModal.variantLabel ? (
              <p className={CART_ADD_SUCCESS_TOAST_VARIANT_CLASS}>
                {successModal.variantLabel}
              </p>
            ) : null}
            <div className="mt-1.5 flex flex-wrap items-baseline gap-x-1.5 gap-y-0.5">
              <span className={CART_ADD_SUCCESS_TOAST_PRICE_CLASS}>
                {formatVnd(successModal.price)}
              </span>
              {hasSale ? (
                <span className={CART_ADD_SUCCESS_TOAST_ORIGINAL_PRICE_CLASS}>
                  {formatVnd(successModal.originalPrice)}
                </span>
              ) : null}
            </div>
          </div>
        </div>

        <div className={CART_ADD_SUCCESS_TOAST_CTA_WRAP_CLASS}>
          <Link
            href="/cart"
            onClick={handleClose}
            className={CART_ADD_SUCCESS_TOAST_CTA_CLASS}
          >
            Xem giỏ hàng
            <IconArrowRight />
          </Link>
        </div>
      </div>
    </div>
  );

  return createPortal(content, document.body);
}
