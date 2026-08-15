'use client';

import { useEffect, useRef, useState, useSyncExternalStore } from 'react';
import { createPortal } from 'react-dom';
import { usePathname } from 'next/navigation';
import AccountMobileMenuList from '@/components/account/AccountMobileMenuList';
import { getAccountHubGreetingAction } from '@/lib/actions/profile';
import { handleActionAuthResponse } from '@/lib/auth/navigateSessionClear';
import {
  ACCOUNT_MOBILE_HUB_BACKDROP_CLASS,
  ACCOUNT_MOBILE_HUB_CLOSE_BTN_CLASS,
  ACCOUNT_MOBILE_HUB_GREETING_BADGE_CLASS,
  ACCOUNT_MOBILE_HUB_GREETING_SECTION_CLASS,
  ACCOUNT_MOBILE_HUB_GREETING_TITLE_CLASS,
  ACCOUNT_MOBILE_HUB_PANEL_CLASS,
  ACCOUNT_MOBILE_HUB_PANEL_CLOSED_CLASS,
  ACCOUNT_MOBILE_HUB_PANEL_OPEN_CLASS,
} from '@/lib/shared/breakpoints';
import { useAuthUiStore } from '@/stores/useAuthUiStore';
import { cn } from '@/lib/utils';

function subscribeNoop() {
  return () => {};
}

function useClientMounted() {
  return useSyncExternalStore(subscribeNoop, () => true, () => false);
}

/**
 * Panel tài khoản mobile — trượt từ phải, full chiều cao màn hình.
 */
export default function AuthAccountMobilePanel() {
  const mounted = useClientMounted();
  const isOpen = useAuthUiStore((s) => s.isAccountMenuOpen);
  const closeAccountMenu = useAuthUiStore((s) => s.closeAccountMenu);
  const pathname = usePathname();
  const pathnameRef = useRef(pathname);
  const [displayName, setDisplayName] = useState('');

  /** Đóng khi đổi route — không phụ thuộc isOpen. */
  useEffect(() => {
    if (pathnameRef.current !== pathname) {
      pathnameRef.current = pathname;
      closeAccountMenu();
    }
  }, [pathname, closeAccountMenu]);

  useEffect(() => {
    if (!isOpen) return undefined;

    let cancelled = false;
    getAccountHubGreetingAction().then((result) => {
      if (cancelled) return;
      if (handleActionAuthResponse(result)) return;
      if (result.name) {
        setDisplayName(result.name);
      }
    });

    return () => {
      cancelled = true;
    };
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) return undefined;

    const onKeyDown = (event) => {
      if (event.key === 'Escape') closeAccountMenu();
    };
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [closeAccountMenu, isOpen]);

  if (!mounted) return null;

  const content = (
    <>
      <div
        className={cn(
          ACCOUNT_MOBILE_HUB_BACKDROP_CLASS,
          isOpen ? 'opacity-100' : 'pointer-events-none opacity-0',
        )}
        aria-hidden={!isOpen}
        onClick={closeAccountMenu}
      />

      <aside
        id="auth-account-mobile-hub"
        role="dialog"
        aria-modal="true"
        aria-label="Menu tài khoản"
        aria-hidden={!isOpen}
        className={cn(
          ACCOUNT_MOBILE_HUB_PANEL_CLASS,
          isOpen ? ACCOUNT_MOBILE_HUB_PANEL_OPEN_CLASS : ACCOUNT_MOBILE_HUB_PANEL_CLOSED_CLASS,
        )}
      >
        <section
          className={cn(
            ACCOUNT_MOBILE_HUB_GREETING_SECTION_CLASS,
            'pt-[max(1.25rem,env(safe-area-inset-top))]',
          )}
          aria-label="Lời chào"
        >
          <button
            type="button"
            onClick={closeAccountMenu}
            className={ACCOUNT_MOBILE_HUB_CLOSE_BTN_CLASS}
            aria-label="Đóng menu tài khoản"
          >
            <svg
              width="20"
              height="20"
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
          </button>
          <h2 className={ACCOUNT_MOBILE_HUB_GREETING_TITLE_CLASS}>
            Hi, {displayName || 'bạn'}
          </h2>
          <p className={ACCOUNT_MOBILE_HUB_GREETING_BADGE_CLASS}>
            <span className="font-bold text-[#0066FF]">MỚI</span>
            <span
              className="inline-flex h-5 w-5 items-center justify-center rounded bg-[#0066FF] text-[10px] text-white"
              aria-hidden="true"
            >
              ♛
            </span>
          </p>
        </section>

        <AccountMobileMenuList onNavigate={closeAccountMenu} />
      </aside>
    </>
  );

  return createPortal(content, document.body);
}
