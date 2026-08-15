'use client';

import { useCallback, useEffect, useLayoutEffect, useSyncExternalStore } from 'react';
import { createPortal } from 'react-dom';
import { useRouter } from 'next/navigation';
import AuthLoginPanel from '@/components/auth/AuthLoginPanel';
import AuthSignupPanel from '@/components/auth/AuthSignupPanel';
import { AuthPromoHeader } from '@/components/auth/authModalShared';
import { handleActionAuthResponse } from '@/lib/auth/navigateSessionClear';
import { buildPathWithoutAuthQuery } from '@/lib/auth/stripAuthSearchParams';
import { clearGuestCart, getGuestCartDisplayMetaBySku } from '@/lib/cart/guestCart';
import { writeCartUiSummary } from '@/lib/cart/cartOwnership';
import { syncCartWithLivePrices } from '@/lib/cart/syncCartPrices';
import { lockBodyScroll, unlockBodyScroll } from '@/lib/shared/bodyScrollLock';
import {
  AUTH_MODAL_BACKDROP_BLUR_CLASS,
  AUTH_MODAL_BACKDROP_CLASS,
  AUTH_MODAL_BACKDROP_DIM_CLASS,
  AUTH_MODAL_BODY_CLASS,
  AUTH_MODAL_CLOSE_BTN_CLASS,
  AUTH_MODAL_PANEL_CLASS,
  AUTH_MODAL_PROMO_HEADER_CLASS,
  AUTH_MODAL_ROOT_CLASS,
  AUTH_MODAL_SHEET_CLASS,
} from '@/lib/shared/breakpoints';
import { useAuthUiStore } from '@/stores/useAuthUiStore';
import { useCartUiStore } from '@/stores/useCartUiStore';
import { useSessionStore } from '@/stores/useSessionStore';

function subscribeNoop() {
  return () => {};
}

function useClientMounted() {
  return useSyncExternalStore(subscribeNoop, () => true, () => false);
}

function IconClose() {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" aria-hidden="true">
      <line x1="18" y1="6" x2="6" y2="18" />
      <line x1="6" y1="6" x2="18" y2="18" />
    </svg>
  );
}

/**
 * Modal đăng nhập / đăng ký — mobile: bottom sheet Coolmate · desktop: dialog giữa màn hình.
 */
export default function AuthModal() {
  const mounted = useClientMounted();
  const router = useRouter();

  const isOpen = useAuthUiStore((s) => s.isOpen);
  const mode = useAuthUiStore((s) => s.mode);
  const authFormEpoch = useAuthUiStore((s) => s.authFormEpoch);
  const returnUrl = useAuthUiStore((s) => s.returnUrl);
  const bannerMessage = useAuthUiStore((s) => s.bannerMessage);
  const closeAuth = useAuthUiStore((s) => s.closeAuth);
  const setMode = useAuthUiStore((s) => s.setMode);
  const setLoggedIn = useSessionStore((s) => s.setLoggedIn);

  const handleAuthSuccess = useCallback(async () => {
    if (typeof window !== 'undefined') {
      const params = new URLSearchParams(window.location.search);
      if (params.has('auth') || params.has('from') || params.has('message') || params.has('reason')) {
        const cleanPath = buildPathWithoutAuthQuery(window.location.pathname, params);
        window.history.replaceState(null, '', cleanPath);
        await router.replace(cleanPath, { scroll: false });
      }
    }

    closeAuth();
    setLoggedIn(true);

    const guestMeta = getGuestCartDisplayMetaBySku();
    Object.entries(guestMeta).forEach(([skuId, meta]) => {
      useCartUiStore.getState().setItemMeta(skuId, meta);
    });

    const syncPromise = syncCartWithLivePrices(() => ({
      ...guestMeta,
      ...useCartUiStore.getState().itemMetaBySku,
    }), { force: true, loginTransition: true });

    try {
      const result = await syncPromise;

      if (handleActionAuthResponse(result)) {
        setLoggedIn(false);
        return;
      }

      clearGuestCart();
      writeCartUiSummary({
        items: result.items ?? [],
        subtotal: result.subtotal ?? 0,
        lineCount: result.lineCount ?? 0,
        totalQuantity: result.totalQuantity ?? 0,
      });
    } finally {
      router.refresh();
    }

    const currentPath = typeof window !== 'undefined' ? window.location.pathname : '';
    if (returnUrl && returnUrl !== '/' && returnUrl !== currentPath) {
      router.push(returnUrl);
    }
  }, [closeAuth, returnUrl, router, setLoggedIn]);

  useLayoutEffect(() => {
    if (isOpen) return undefined;
    unlockBodyScroll();
    return undefined;
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) return undefined;

    const onKeyDown = (event) => {
      if (event.key === 'Escape') closeAuth();
    };
    window.addEventListener('keydown', onKeyDown);

    return () => {
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [closeAuth, isOpen]);

  if (!mounted) return null;

  return createPortal(
    <div
      data-open={isOpen ? 'true' : 'false'}
      aria-hidden={!isOpen}
      inert={!isOpen}
      className={AUTH_MODAL_ROOT_CLASS}
    >
      <div
        role="presentation"
        className={AUTH_MODAL_BACKDROP_CLASS}
        onClick={closeAuth}
      >
        <div aria-hidden="true" className={AUTH_MODAL_BACKDROP_DIM_CLASS} />
        <div aria-hidden="true" className={AUTH_MODAL_BACKDROP_BLUR_CLASS} />
      </div>

      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="auth-modal-title"
        className={AUTH_MODAL_PANEL_CLASS}
        onClick={(event) => event.stopPropagation()}
      >
        <div className={AUTH_MODAL_SHEET_CLASS}>
          <button
            type="button"
            onClick={closeAuth}
            aria-label="Đóng đăng nhập"
            tabIndex={isOpen ? 0 : -1}
            className={AUTH_MODAL_CLOSE_BTN_CLASS}
          >
            <IconClose />
          </button>

          <AuthPromoHeader className={AUTH_MODAL_PROMO_HEADER_CLASS} />

          {bannerMessage ? (
            <p className="mb-3 shrink-0 rounded-xl border border-amber-200 bg-amber-50 px-3 py-2 text-sm text-amber-800 lg:mb-2">
              {bannerMessage}
            </p>
          ) : null}

          <div id="auth-modal-title" className="sr-only">
            {mode === 'login' ? 'Đăng nhập GreenMate' : 'Đăng ký GreenMate'}
          </div>

          <div className={AUTH_MODAL_BODY_CLASS}>
            {mode === 'login' ? (
              <AuthLoginPanel
                key={`login-${authFormEpoch}`}
                onSuccess={handleAuthSuccess}
                onSwitchSignup={() => setMode('signup')}
              />
            ) : (
              <AuthSignupPanel
                key={`signup-${authFormEpoch}`}
                onSuccess={handleAuthSuccess}
                onSwitchLogin={() => setMode('login')}
              />
            )}
          </div>
        </div>
      </div>
    </div>,
    document.body,
  );
}
