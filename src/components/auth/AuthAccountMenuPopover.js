'use client';

import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { cn } from '@/lib/utils';
import { AUTH_ACCOUNT_MENU_ITEMS } from '@/lib/shared/accountMenu';
import {
  AUTH_ACCOUNT_MENU_ITEM_CLASS,
  AUTH_ACCOUNT_MENU_ITEM_DISABLED_CLASS,
  AUTH_ACCOUNT_MENU_PANEL_SHELL_CLASS,
  AUTH_ACCOUNT_MENU_PANEL_SPEC,
} from '@/lib/shared/breakpoints';
import { useClientLogout } from '@/hooks/useClientLogout';
import { useAuthUiStore } from '@/stores/useAuthUiStore';

/**
 * @param {DOMRect} rect
 * @param {DOMRect | null | undefined} headerBarRect
 */
function getPanelPosition(rect, headerBarRect) {
  const viewportPadding = 16;
  const panelWidth = Math.min(
    window.innerWidth - viewportPadding * 2,
    AUTH_ACCOUNT_MENU_PANEL_SPEC.widthPx,
  );
  const ARROW_PROTRUSION_PX = 8;
  const top = (headerBarRect?.bottom ?? rect.bottom) - ARROW_PROTRUSION_PX;
  const anchorCenterX = rect.left + rect.width / 2;
  const ARROW_INSET_FROM_RIGHT = 28;

  let panelLeft = anchorCenterX - (panelWidth - ARROW_INSET_FROM_RIGHT);
  panelLeft = Math.max(
    viewportPadding,
    Math.min(panelLeft, window.innerWidth - panelWidth - viewportPadding),
  );
  const arrowLeft = anchorCenterX - panelLeft;
  const clampedArrowLeft = Math.max(24, Math.min(arrowLeft, panelWidth - 24));

  return {
    top,
    left: panelLeft,
    width: panelWidth,
    arrowLeft: clampedArrowLeft,
  };
}

/**
 * Menu tài khoản — portal dưới avatar (desktop hover · mobile click).
 *
 * @param {{
 *   anchorRef: React.RefObject<HTMLElement | null>,
 *   onPanelMouseEnter?: () => void,
 *   onPanelMouseLeave?: () => void,
 *   onPanelPointerDown?: () => void,
 * }} props
 */
export default function AuthAccountMenuPopover({
  anchorRef,
  onPanelMouseEnter,
  onPanelMouseLeave,
  onPanelPointerDown,
}) {
  const isOpen = useAuthUiStore((s) => s.isAccountMenuOpen);
  const closeAccountMenu = useAuthUiStore((s) => s.closeAccountMenu);
  const { logout, isPending } = useClientLogout();
  const panelRef = useRef(null);
  const [mounted, setMounted] = useState(false);
  const [panelStyle, setPanelStyle] = useState(null);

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
      setPanelStyle(getPanelPosition(rect, headerBarRect));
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
  }, [isOpen, anchorRef]);

  useEffect(() => {
    if (!isOpen) return undefined;

    const onKeyDown = (event) => {
      if (event.key === 'Escape') closeAccountMenu();
    };
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [closeAccountMenu, isOpen]);

  useEffect(() => {
    if (!isOpen) return undefined;

    const onPointerDown = (event) => {
      const target = event.target;
      if (!(target instanceof Node)) return;
      if (panelRef.current?.contains(target)) return;
      if (anchorRef.current?.contains(target)) return;
      closeAccountMenu();
    };

    document.addEventListener('pointerdown', onPointerDown);
    return () => document.removeEventListener('pointerdown', onPointerDown);
  }, [anchorRef, closeAccountMenu, isOpen]);

  const handleNavigate = () => {
    closeAccountMenu();
  };

  if (!isOpen || !mounted || !panelStyle) return null;

  const content = (
    <div
      ref={panelRef}
      id="auth-account-menu"
      role="menu"
      aria-label="Menu tài khoản"
      style={{
        '--auth-menu-top': `${panelStyle.top}px`,
        '--auth-menu-left': `${panelStyle.left}px`,
        width: panelStyle.width,
      }}
      className={cn(
        'fixed z-[75]',
        'top-[var(--auth-menu-top)]',
        'left-[var(--auth-menu-left)]',
      )}
      onMouseEnter={onPanelMouseEnter}
      onMouseLeave={onPanelMouseLeave}
      onPointerDown={(event) => {
        event.stopPropagation();
        onPanelPointerDown?.();
      }}
    >
      <div
        className="absolute -top-2 h-4 w-4 -translate-x-1/2 rotate-45 border-l border-t border-gray-200 bg-white"
        style={{ left: `${panelStyle.arrowLeft}px` }}
        aria-hidden="true"
      />

      <div className={AUTH_ACCOUNT_MENU_PANEL_SHELL_CLASS}>
        <ul className="m-0 list-none p-0">
          {AUTH_ACCOUNT_MENU_ITEMS.map((item) => (
            <li key={item.key} role="none">
              {item.soon || !item.href ? (
                <span
                  role="menuitem"
                  aria-disabled="true"
                  className={AUTH_ACCOUNT_MENU_ITEM_DISABLED_CLASS}
                  title="Sắp ra mắt"
                >
                  {item.label}
                </span>
              ) : (
                <Link
                  href={item.href}
                  role="menuitem"
                  className={AUTH_ACCOUNT_MENU_ITEM_CLASS}
                  onClick={handleNavigate}
                >
                  {item.label}
                </Link>
              )}
            </li>
          ))}
        </ul>

        <div className="mx-4 border-t border-gray-100" aria-hidden="true" />

        <button
          type="button"
          role="menuitem"
          disabled={isPending}
          onClick={logout}
          className={cn(
            AUTH_ACCOUNT_MENU_ITEM_CLASS,
            'text-rose-600 hover:bg-rose-50 hover:text-rose-700 disabled:opacity-40',
          )}
        >
          {isPending ? 'Đang xử lý…' : 'Đăng xuất'}
        </button>
      </div>
    </div>
  );

  return createPortal(content, document.body);
}
