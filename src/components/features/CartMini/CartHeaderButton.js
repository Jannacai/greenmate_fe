'use client';

import { useCallback, useEffect, useRef } from 'react';
import Link from 'next/link';
import { CartMiniPopover } from '@/components/features/CartMini';
import { useIsDesktop } from '@/hooks/useBreakpoint';
import { useCartUiStore } from '@/stores/useCartUiStore';

const HOVER_CLOSE_DELAY_MS = 180;

function IconCart() {
  return (
    <svg
      width="22"
      height="22"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className="block shrink-0"
      aria-hidden="true"
    >
      <path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z" />
      <line x1="3" y1="6" x2="21" y2="6" />
      <path d="M16 10a4 4 0 0 1-8 0" />
    </svg>
  );
}

/**
 * Icon giỏ header — click vào `/cart`, hover (desktop) mở mini-cart popover.
 *
 * @param {{
 *   className?: string,
 *   badgeClassName?: string,
 *   panelAlign?: 'right' | 'center',
 * }} props
 */
export default function CartHeaderButton({
  className,
  badgeClassName,
  panelAlign = 'right',
}) {
  const anchorRef = useRef(null);
  const closeTimerRef = useRef(null);
  const isDesktop = useIsDesktop();
  const openCart = useCartUiStore((s) => s.openCart);
  const closeCart = useCartUiStore((s) => s.closeCart);
  const cartCount = useCartUiStore((s) => s.optimisticCount ?? 0);
  const isCartOpen = useCartUiStore((s) => s.isCartOpen);

  const clearCloseTimer = useCallback(() => {
    if (closeTimerRef.current) {
      clearTimeout(closeTimerRef.current);
      closeTimerRef.current = null;
    }
  }, []);

  const scheduleCloseCart = useCallback(() => {
    clearCloseTimer();
    closeTimerRef.current = setTimeout(() => {
      closeCart();
      closeTimerRef.current = null;
    }, HOVER_CLOSE_DELAY_MS);
  }, [clearCloseTimer, closeCart]);

  const handleHoverEnter = useCallback(() => {
    if (!isDesktop) return;
    clearCloseTimer();
    openCart();
  }, [isDesktop, clearCloseTimer, openCart]);

  const handleHoverLeave = useCallback(() => {
    if (!isDesktop) return;
    scheduleCloseCart();
  }, [isDesktop, scheduleCloseCart]);

  useEffect(() => () => clearCloseTimer(), [clearCloseTimer]);

  return (
    <div
      className="relative shrink-0"
      onMouseEnter={handleHoverEnter}
      onMouseLeave={handleHoverLeave}
    >
      <Link
        href="/cart"
        aria-label="Giỏ hàng"
        aria-expanded={isCartOpen}
        aria-controls="cart-mini-popover"
        className={className}
      >
        <span
          ref={anchorRef}
          className="relative inline-flex size-full items-center justify-center leading-none"
        >
          <IconCart />
          {cartCount > 0 ? (
            <span className={badgeClassName}>
              {cartCount}
            </span>
          ) : null}
        </span>
      </Link>
      <CartMiniPopover
        panelAlign={panelAlign}
        anchorRef={anchorRef}
        onPanelMouseEnter={handleHoverEnter}
        onPanelMouseLeave={handleHoverLeave}
        onPanelPointerDown={clearCloseTimer}
      />
    </div>
  );
}
