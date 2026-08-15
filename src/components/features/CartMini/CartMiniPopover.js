'use client';

import Image from 'next/image';
import Link from 'next/link';
import { useEffect, useRef, useState, useTransition } from 'react';
import { createPortal } from 'react-dom';
import { cn } from '@/lib/utils';
import { formatVnd } from '@/lib/mappers/cart';
import { handleActionAuthResponse } from '@/lib/auth/navigateSessionClear';
import { writeCartUiSummary } from '@/lib/cart/cartOwnership';
import { syncCartWithLivePrices } from '@/lib/cart/syncCartPrices';
import { getLoginCartSyncPromise } from '@/lib/cart/loginCartSync';
import { removeCartLineFromClient } from '@/lib/cart/addToCartClient';
import { useCartUiStore } from '@/stores/useCartUiStore';
import { useSessionStore } from '@/stores/useSessionStore';
import {
  CART_MINI_ITEM_IMAGE_SIZES,
  CART_MINI_ITEM_IMAGE_SPEC,
  CART_MINI_ITEM_NAME_CLASS,
  CART_MINI_ITEM_ORIGINAL_PRICE_CLASS,
  CART_MINI_ITEM_PRICE_CLASS,
  CART_MINI_ITEM_QUANTITY_CLASS,
  CART_MINI_ITEM_VARIANT_CLASS,
  CART_MINI_PANEL_SHELL_CLASS,
  CART_MINI_PANEL_SPEC,
} from '@/lib/shared/breakpoints';

function IconBagLarge() {
  return (
    <svg
      width="48"
      height="48"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.25"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className="text-gray-300"
    >
      <path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z" />
      <line x1="3" y1="6" x2="21" y2="6" />
      <path d="M16 10a4 4 0 0 1-8 0" />
    </svg>
  );
}

function IconCloseSmall() {
  return (
    <svg
      width="14"
      height="14"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      aria-hidden="true"
    >
      <line x1="18" y1="6" x2="6" y2="18" />
      <line x1="6" y1="6" x2="18" y2="18" />
    </svg>
  );
}

/**
 * @param {DOMRect} rect — vùng đo của icon giỏ (span anchor bọc SVG)
 * @param {'right' | 'center'} panelAlign
 * @param {DOMRect | null | undefined} headerBarRect — mép dưới thanh header trắng
 */
function getPanelPosition(rect, panelAlign, headerBarRect) {
  const viewportPadding = 16;
  const panelWidth = Math.min(
    window.innerWidth - viewportPadding * 2,
    CART_MINI_PANEL_SPEC.widthPx,
  );
  /**
   * Mũi tên `-top-2` (8px) — kéo panel lên để khối trắng sát mép dưới header,
   * mũi tên nối vào vùng mép header (Coolmate).
   */
  const ARROW_PROTRUSION_PX = 8;
  const top = (headerBarRect?.bottom ?? rect.bottom) - ARROW_PROTRUSION_PX;
  const anchorCenterX = rect.left + rect.width / 2;

  /** Coolmate: mũi tên nằm gần góc phải panel, không phải giữa panel */
  const ARROW_INSET_FROM_RIGHT = 28;

  let panelLeft;
  let arrowLeft;

  if (panelAlign === 'center') {
    panelLeft = anchorCenterX - panelWidth / 2;
    panelLeft = Math.max(
      viewportPadding,
      Math.min(panelLeft, window.innerWidth - panelWidth - viewportPadding),
    );
    arrowLeft = anchorCenterX - panelLeft;
  } else {
    arrowLeft = panelWidth - ARROW_INSET_FROM_RIGHT;
    panelLeft = anchorCenterX - arrowLeft;
    panelLeft = Math.max(
      viewportPadding,
      Math.min(panelLeft, window.innerWidth - panelWidth - viewportPadding),
    );
    arrowLeft = anchorCenterX - panelLeft;
  }

  arrowLeft = Math.max(24, Math.min(arrowLeft, panelWidth - 24));

  return {
    top,
    left: panelLeft,
    width: panelWidth,
    arrowLeft,
  };
}

/**
 * Mini-cart dropdown — portal body (tránh z-index/overflow header fixed).
 *
 * @param {{
 *   panelAlign?: 'right' | 'center',
 *   anchorRef: React.RefObject<HTMLElement | null>,
 *   onPanelMouseEnter?: () => void,
 *   onPanelMouseLeave?: () => void,
 *   onPanelPointerDown?: () => void,
 * }} props
 */
export default function CartMiniPopover({
  panelAlign = 'right',
  anchorRef,
  onPanelMouseEnter,
  onPanelMouseLeave,
  onPanelPointerDown,
}) {
  const isOpen = useCartUiStore((s) => s.isCartOpen);
  const closeCart = useCartUiStore((s) => s.closeCart);
  const cartItems = useCartUiStore((s) => s.cartItems);
  const cartSubtotal = useCartUiStore((s) => s.cartSubtotal);
  const cartLineCount = useCartUiStore((s) => s.cartLineCount);
  const isCartLoading = useCartUiStore((s) => s.isCartLoading);
  const setCartLoading = useCartUiStore((s) => s.setCartLoading);
  const isLoggedIn = useSessionStore((s) => s.isLoggedIn);
  const getItemMetaBySku = useCartUiStore((s) => s.getItemMetaBySku);
  const panelRef = useRef(null);
  const [mounted, setMounted] = useState(false);
  const [panelStyle, setPanelStyle] = useState(null);
  const [isRemoving, startRemove] = useTransition();

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (!isOpen || !anchorRef.current) return undefined;

    const updatePosition = () => {
      if (!anchorRef.current) return;
      const rect = anchorRef.current.getBoundingClientRect();
      if (rect.width === 0 || rect.height === 0) {
        setPanelStyle(null);
        return;
      }
      const headerBar = anchorRef.current.closest('[data-header-bar]');
      const headerBarRect = headerBar?.getBoundingClientRect();
      setPanelStyle(getPanelPosition(rect, panelAlign, headerBarRect));
    };

    updatePosition();
    const rafId = requestAnimationFrame(updatePosition);
    window.addEventListener('resize', updatePosition);
    window.addEventListener('scroll', updatePosition, { passive: true });

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', updatePosition);
      window.removeEventListener('scroll', updatePosition);
    };
  }, [isOpen, anchorRef, panelAlign]);

  useEffect(() => {
    if (!isOpen) return undefined;

    let cancelled = false;
    setCartLoading(true);

    const loginSync = getLoginCartSyncPromise();
    const syncPromise = loginSync ?? syncCartWithLivePrices(getItemMetaBySku);

    syncPromise
      .then((result) => {
        if (cancelled) return;
        if (handleActionAuthResponse(result)) return;
        writeCartUiSummary({
          items: result.items ?? [],
          subtotal: result.subtotal ?? 0,
          lineCount: result.lineCount ?? 0,
          totalQuantity: result.totalQuantity ?? 0,
        });
      })
      .finally(() => {
        if (!cancelled) setCartLoading(false);
      });

    const onKeyDown = (event) => {
      if (event.key === 'Escape') closeCart();
    };
    document.addEventListener('keydown', onKeyDown);

    return () => {
      cancelled = true;
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [isOpen, setCartLoading, getItemMetaBySku, closeCart, isLoggedIn]);

  useEffect(() => {
    if (!isOpen) return undefined;

    const onPointerDown = (event) => {
      const target = event.target;
      if (!(target instanceof Node)) return;
      if (panelRef.current?.contains(target)) return;
      if (anchorRef.current?.contains(target)) return;
      closeCart();
    };

    document.addEventListener('pointerdown', onPointerDown);
    return () => document.removeEventListener('pointerdown', onPointerDown);
  }, [isOpen, closeCart, anchorRef]);

  const handlePanelPointerDown = (event) => {
    event.stopPropagation();
    onPanelPointerDown?.();
  };

  if (!isOpen || !mounted || !panelStyle) return null;

  const isEmpty = !isCartLoading && cartItems.length === 0;
  const productCountLabel = cartLineCount === 1
    ? '1 sản phẩm'
    : `${cartLineCount} sản phẩm`;

  const handleRemove = (item) => {
    startRemove(async () => {
      const result = await removeCartLineFromClient(item);

      if (!result.success) return;

      if (result.lineRemoved && result.skuId) {
        const prev = useCartUiStore.getState().cartItems ?? [];
        const items = prev.filter((row) => row.skuId !== result.skuId);
        writeCartUiSummary({
          items,
          lineCount: items.length,
          subtotal: items.reduce((sum, row) => sum + row.price * row.quantity, 0),
          totalQuantity: items.reduce((sum, row) => sum + row.quantity, 0),
        });
        return;
      }

      writeCartUiSummary({
        items: result.items ?? [],
        subtotal: result.subtotal ?? 0,
        lineCount: result.lineCount ?? 0,
        totalQuantity: result.totalQuantity ?? 0,
      });
    });
  };

  const handleNavigateToProduct = () => {
    closeCart();
  };

  const stopPanelEvent = (event) => {
    event.stopPropagation();
    onPanelPointerDown?.();
  };

  const panelPositionClass = 'left-[var(--cart-panel-left)]';

  const content = (
    <div
      ref={panelRef}
      id="cart-mini-popover"
      role="region"
      aria-label="Giỏ hàng nhanh"
      style={{
        '--cart-panel-top': `${panelStyle.top}px`,
        '--cart-panel-left': `${panelStyle.left}px`,
        width: panelStyle.width,
      }}
      className={cn(
        'fixed z-[75]',
        'top-[var(--cart-panel-top)]',
        panelPositionClass,
      )}
      onMouseEnter={onPanelMouseEnter}
      onMouseLeave={onPanelMouseLeave}
      onPointerDown={handlePanelPointerDown}
    >
      <div
        className="absolute -top-2 h-4 w-4 -translate-x-1/2 rotate-45 border-l border-t border-gray-200 bg-white"
        style={{ left: `${panelStyle.arrowLeft}px` }}
        aria-hidden="true"
      />

      <div className={CART_MINI_PANEL_SHELL_CLASS}>
        {isEmpty ? (
          <div className="flex flex-col items-center px-6 py-10 text-center">
            <IconBagLarge />
            <p className="mt-4 text-sm text-gray-600 leading-relaxed max-w-[280px]">
              Giỏ hàng đang trống — hãy chọn thêm hạt dinh dưỡng hoặc sữa hạt organic
              để bắt đầu hành trình sống xanh cùng GreenMate.
            </p>
            <Link
              href="/hat-dinh-duong"
              className="mt-5 text-sm font-semibold text-brand-primary hover:underline underline-offset-2"
            >
              Khám phá sản phẩm
            </Link>
          </div>
        ) : (
          <>
            <div className="flex shrink-0 items-center justify-between gap-3 border-b border-gray-100 px-4 py-3">
              <p className="text-sm text-brand-dark">
                Tạm tính:{' '}
                <span className="font-bold">
                  {isCartLoading ? '...' : formatVnd(cartSubtotal)}
                </span>
                {!isCartLoading && cartLineCount > 0 ? (
                  <span className="text-gray-500 font-normal">
                    {' '}
                    ({productCountLabel})
                  </span>
                ) : null}
              </p>
              <Link
                href="/cart"
                className="shrink-0 text-sm font-semibold text-brand-primary hover:underline underline-offset-2 whitespace-nowrap"
              >
                Xem tất cả
              </Link>
            </div>

            <ul
              className={cn(
                'min-h-0 flex-1 divide-y divide-gray-100 overflow-y-auto overscroll-contain',
                (isCartLoading || isRemoving) && 'opacity-60 pointer-events-none',
              )}
            >
              {isCartLoading ? (
                <li className="px-4 py-8 text-center text-sm text-gray-500">
                  Đang tải giỏ hàng...
                </li>
              ) : (
                cartItems.map((item) => {
                  const hasSale = item.originalPrice != null && item.originalPrice > item.price;

                  return (
                    <li key={item.skuId} className="relative flex gap-3 px-4 py-4">
                      <button
                        type="button"
                        onPointerDown={stopPanelEvent}
                        onClick={(event) => {
                          event.stopPropagation();
                          handleRemove(item);
                        }}
                        disabled={isRemoving}
                        aria-label={`Xóa ${item.name} khỏi giỏ`}
                        className="absolute right-3 top-4 z-10 flex h-6 w-6 items-center justify-center rounded-full text-gray-400 hover:bg-gray-100 hover:text-brand-dark transition-colors disabled:opacity-40"
                      >
                        <IconCloseSmall />
                      </button>

                      {item.href ? (
                        <Link
                          href={item.href}
                          onPointerDown={stopPanelEvent}
                          onClick={handleNavigateToProduct}
                          className={cn(
                            CART_MINI_ITEM_IMAGE_SPEC.wrapperClass,
                            'hover:opacity-90 transition-opacity',
                          )}
                        >
                          {item.image ? (
                            <Image
                              src={item.image}
                              alt={item.name}
                              fill
                              sizes={CART_MINI_ITEM_IMAGE_SIZES}
                              quality={85}
                              className="object-cover"
                            />
                          ) : (
                            <div className="flex h-full w-full items-center justify-center text-xs text-gray-400">
                              SP
                            </div>
                          )}
                        </Link>
                      ) : (
                        <div className={CART_MINI_ITEM_IMAGE_SPEC.wrapperClass}>
                          {item.image ? (
                            <Image
                              src={item.image}
                              alt={item.name}
                              fill
                              sizes={CART_MINI_ITEM_IMAGE_SIZES}
                              quality={85}
                              className="object-cover"
                            />
                          ) : (
                            <div className="flex h-full w-full items-center justify-center text-xs text-gray-400">
                              SP
                            </div>
                          )}
                        </div>
                      )}

                      <div className="min-w-0 flex-1 pr-6">
                        {item.href ? (
                          <Link
                            href={item.href}
                            onPointerDown={stopPanelEvent}
                            onClick={handleNavigateToProduct}
                            className={cn(
                              CART_MINI_ITEM_NAME_CLASS,
                              'pr-2 block hover:text-brand-primary transition-colors',
                            )}
                          >
                            {item.name}
                          </Link>
                        ) : (
                          <p className={cn(CART_MINI_ITEM_NAME_CLASS, 'pr-2')}>
                            {item.name}
                          </p>
                        )}
                        {item.variantLabel ? (
                          <p className={CART_MINI_ITEM_VARIANT_CLASS}>
                            {item.variantLabel}
                          </p>
                        ) : null}
                        <div className="mt-2 flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
                          <span className={CART_MINI_ITEM_PRICE_CLASS}>
                            {formatVnd(item.price)}
                          </span>
                          {hasSale ? (
                            <span className={CART_MINI_ITEM_ORIGINAL_PRICE_CLASS}>
                              {formatVnd(item.originalPrice)}
                            </span>
                          ) : null}
                          <span className={CART_MINI_ITEM_QUANTITY_CLASS}>
                            x{item.quantity}
                          </span>
                        </div>
                      </div>
                    </li>
                  );
                })
              )}
            </ul>
          </>
        )}
      </div>
    </div>
  );

  return createPortal(content, document.body);
}
