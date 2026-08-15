'use client';

import { useCallback, useEffect, useRef } from 'react';
import AuthAccountMenuPopover from '@/components/auth/AuthAccountMenuPopover';
import AuthAccountMobilePanelLoader from '@/components/auth/AuthAccountMobilePanelLoader';
import { useIsDesktop } from '@/hooks/useBreakpoint';
import { useEffectiveAuthSession } from '@/hooks/useEffectiveAuthSession';
import { lockBodyScroll, unlockBodyScroll } from '@/lib/shared/bodyScrollLock';
import { useAuthUiStore } from '@/stores/useAuthUiStore';

const HOVER_CLOSE_DELAY_MS = 180;

/**
 * Pathname + query hiện tại — chỉ đọc lúc click (tránh usePathname trong root layout / cacheComponents).
 *
 * @returns {string}
 */
function readCurrentReturnUrl() {
  if (typeof window === 'undefined') return '/';
  const { pathname, search } = window.location;
  if (!pathname.startsWith('/')) return '/';
  return `${pathname}${search}`;
}

/**
 * Icon user header — guest: mở modal đăng nhập · đã login: menu tài khoản (hover desktop / hub mobile).
 *
 * @param {{
 *   className?: string,
 *   children: React.ReactNode,
 *   initialLoggedIn?: boolean,
 * }} props
 */
export default function HeaderAuthButton({
  className,
  children,
  initialLoggedIn = false,
  ...rest
}) {
  const { isLoggedIn, sessionResolved } = useEffectiveAuthSession(initialLoggedIn);
  const openAuth = useAuthUiStore((s) => s.openAuth);
  const openAccountMenu = useAuthUiStore((s) => s.openAccountMenu);
  const closeAccountMenu = useAuthUiStore((s) => s.closeAccountMenu);
  const toggleAccountMenu = useAuthUiStore((s) => s.toggleAccountMenu);
  const isAccountMenuOpen = useAuthUiStore((s) => s.isAccountMenuOpen);
  const isDesktop = useIsDesktop();
  const anchorRef = useRef(null);
  const closeTimerRef = useRef(null);

  const clearCloseTimer = useCallback(() => {
    if (closeTimerRef.current) {
      clearTimeout(closeTimerRef.current);
      closeTimerRef.current = null;
    }
  }, []);

  const scheduleCloseMenu = useCallback(() => {
    clearCloseTimer();
    closeTimerRef.current = setTimeout(() => {
      closeAccountMenu();
      closeTimerRef.current = null;
    }, HOVER_CLOSE_DELAY_MS);
  }, [clearCloseTimer, closeAccountMenu]);

  const handleHoverEnter = useCallback(() => {
    if (!isDesktop) return;
    clearCloseTimer();
    openAccountMenu();
  }, [clearCloseTimer, isDesktop, openAccountMenu]);

  const handleHoverLeave = useCallback(() => {
    if (!isDesktop) return;
    scheduleCloseMenu();
  }, [isDesktop, scheduleCloseMenu]);

  const handleClick = useCallback(() => {
    if (sessionResolved && isLoggedIn) {
      if (isDesktop) {
        toggleAccountMenu();
        return;
      }

      if (isAccountMenuOpen) {
        closeAccountMenu();
      } else {
        lockBodyScroll();
        openAccountMenu();
      }
      return;
    }
    openAuth({
      mode: 'login',
      returnUrl: readCurrentReturnUrl(),
    });
  }, [
    closeAccountMenu,
    isAccountMenuOpen,
    isDesktop,
    isLoggedIn,
    openAccountMenu,
    openAuth,
    sessionResolved,
    toggleAccountMenu,
  ]);

  useEffect(() => () => clearCloseTimer(), [clearCloseTimer]);

  if (sessionResolved && isLoggedIn) {
    return (
      <div
        className="relative shrink-0"
        onMouseEnter={handleHoverEnter}
        onMouseLeave={handleHoverLeave}
      >
        <button
          type="button"
          aria-label="Tài khoản của tôi"
          aria-haspopup="menu"
          aria-expanded={isAccountMenuOpen}
          aria-controls={isDesktop ? 'auth-account-menu' : 'auth-account-mobile-hub'}
          className={className}
          onClick={handleClick}
          {...rest}
        >
          <span
            ref={anchorRef}
            className="relative inline-flex size-full items-center justify-center leading-none"
          >
            {children}
          </span>
        </button>
        {isDesktop ? (
          <AuthAccountMenuPopover
            anchorRef={anchorRef}
            onPanelMouseEnter={handleHoverEnter}
            onPanelMouseLeave={handleHoverLeave}
            onPanelPointerDown={clearCloseTimer}
          />
        ) : (
          <AuthAccountMobilePanelLoader />
        )}
      </div>
    );
  }

  return (
    <button
      type="button"
      aria-label="Đăng nhập tài khoản"
      aria-haspopup="dialog"
      className={className}
      onClick={handleClick}
      {...rest}
    >
      <span className="inline-flex items-center justify-center leading-none">
        {children}
      </span>
    </button>
  );
}
