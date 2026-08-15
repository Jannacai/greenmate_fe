'use client';

import { useActionState, useEffect, useRef, useState } from 'react';
import { loginModalAction } from '@/lib/actions/auth';
import { getGuestCartLinesForMerge } from '@/lib/cart/guestCart';
import { useAuthUiStore } from '@/stores/useAuthUiStore';
import {
  AUTH_MODAL_FORM_CLASS,
  AUTH_MODAL_FOOTER_LINK_CLASS,
  AUTH_SUBMIT_BTN_CLASS,
  AuthDivider,
  AuthFloatingField,
  AuthSocialButtons,
} from '@/components/auth/authModalShared';

function IconEye({ open }) {
  if (open) {
    return (
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
        <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94" />
        <path d="M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19" />
        <line x1="1" y1="1" x2="23" y2="23" />
      </svg>
    );
  }
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
      <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
      <circle cx="12" cy="12" r="3" />
    </svg>
  );
}

/**
 * Form đăng nhập trong modal auth.
 *
 * @param {{
 *   onSuccess?: () => void | Promise<void>,
 *   onSwitchSignup?: () => void,
 * }} props
 */
export default function AuthLoginPanel({ onSuccess, onSwitchSignup }) {
  const [state, formAction, isPending] = useActionState(loginModalAction, null);
  const [showPassword, setShowPassword] = useState(false);
  const openAuth = useAuthUiStore((s) => s.openAuth);
  const handledSuccess = useRef(false);

  useEffect(() => {
    if (!state?.success || !onSuccess || handledSuccess.current) return;
    handledSuccess.current = true;
    onSuccess();
  }, [state, onSuccess]);

  const handleSubmit = (event) => {
    useAuthUiStore.getState().clearBannerMessage();
    const form = event.currentTarget;
    const guestInput = form.elements.namedItem('guest_cart');
    if (guestInput instanceof HTMLInputElement) {
      guestInput.value = JSON.stringify(getGuestCartLinesForMerge());
    }
  };

  const handleSwitchSignup = onSwitchSignup ?? (() => openAuth({ mode: 'signup' }));

  const fieldErrors = state?.fieldErrors ?? {};
  const identifierError = fieldErrors.identifier?.[0] ?? fieldErrors.email?.[0];

  return (
    <form action={formAction} onSubmit={handleSubmit} className={AUTH_MODAL_FORM_CLASS}>
      <input type="hidden" name="guest_cart" defaultValue="[]" />

      <p className="text-center text-sm font-medium text-brand-dark lg:text-[13px]">
        Đăng nhập hoặc đăng ký (miễn phí)
      </p>

      <AuthSocialButtons />
      <AuthDivider />

      <AuthFloatingField
        id="auth-identifier"
        name="identifier"
        label="Email/SĐT của bạn"
        type="text"
        autoComplete="username"
        required
        error={identifierError}
      />

      <AuthFloatingField
        id="auth-password"
        name="password"
        label="Mật khẩu"
        type={showPassword ? 'text' : 'password'}
        autoComplete="current-password"
        required
        minLength={6}
        error={fieldErrors.password?.[0]}
        trailing={(
          <button
            type="button"
            onClick={() => setShowPassword((v) => !v)}
            className="absolute right-3 top-1/2 z-[2] flex min-h-[44px] min-w-[44px] -translate-y-1/2 items-center justify-center text-gray-400 hover:text-brand-primary"
            aria-label={showPassword ? 'Ẩn mật khẩu' : 'Hiện mật khẩu'}
          >
            <IconEye open={showPassword} />
          </button>
        )}
      />

      {state?.error ? (
        <p className="rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-sm text-rose-600">
          {state.error}
        </p>
      ) : null}

      <button type="submit" disabled={isPending} className={AUTH_SUBMIT_BTN_CLASS}>
        {isPending ? 'Đang xử lý…' : 'Đăng nhập'}
      </button>

      <div className="flex items-center justify-between gap-3 pt-1">
        <button
          type="button"
          onClick={handleSwitchSignup}
          className={AUTH_MODAL_FOOTER_LINK_CLASS}
        >
          Đăng ký tài khoản mới
        </button>
        <span className={AUTH_MODAL_FOOTER_LINK_CLASS} title="Sắp ra mắt">
          Quên mật khẩu
        </span>
      </div>
    </form>
  );
}
