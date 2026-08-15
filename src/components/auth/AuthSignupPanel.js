'use client';

import { useActionState, useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { useAuthUiStore } from '@/stores/useAuthUiStore';
import { signupModalAction } from '@/lib/actions/auth';
import { getGuestCartLinesForMerge } from '@/lib/cart/guestCart';
import { cn } from '@/lib/utils';
import {
  AUTH_MODAL_FORM_CLASS,
  AUTH_MODAL_FOOTER_LINK_CLASS,
  AUTH_SUBMIT_BTN_CLASS,
  AuthDivider,
  AuthFloatingField,
  AuthSocialButtons,
} from '@/components/auth/authModalShared';

/**
 * Form đăng ký trong modal auth.
 *
 * @param {{
 *   onSuccess?: () => void | Promise<void>,
 *   onSwitchLogin?: () => void,
 * }} props
 */
export default function AuthSignupPanel({ onSuccess, onSwitchLogin }) {
  const [state, action, isPending] = useActionState(signupModalAction, null);
  const [agreePrivacy, setAgreePrivacy] = useState(false);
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

  const fieldErrors = state?.fieldErrors ?? {};
  const canSubmit = agreePrivacy;

  return (
    <form action={action} onSubmit={handleSubmit} className={AUTH_MODAL_FORM_CLASS}>
      <input type="hidden" name="guest_cart" defaultValue="[]" />

      <p className="text-center text-sm font-medium text-brand-dark">
        Đăng nhập hoặc đăng ký (miễn phí)
      </p>

      <AuthSocialButtons />
      <AuthDivider />

      <div className="grid grid-cols-2 gap-3">
        <AuthFloatingField
          id="auth-name"
          name="name"
          label="Họ và tên"
          type="text"
          autoComplete="name"
          required
          error={fieldErrors.name?.[0]}
        />
        <AuthFloatingField
          id="auth-phone"
          name="phone"
          label="Số điện thoại"
          type="tel"
          autoComplete="tel"
          required
          error={fieldErrors.phone?.[0]}
        />
      </div>

      <AuthFloatingField
        id="auth-email"
        name="email"
        label="Email"
        type="email"
        autoComplete="email"
        required
        error={fieldErrors.email?.[0]}
      />

      <AuthFloatingField
        id="auth-signup-password"
        name="password"
        label="Mật khẩu"
        type="password"
        autoComplete="new-password"
        required
        minLength={6}
        error={fieldErrors.password?.[0]}
      />

      <label className="flex items-start gap-2.5 px-1">
        <input
          type="checkbox"
          name="agreePrivacy"
          checked={agreePrivacy}
          onChange={(e) => setAgreePrivacy(e.target.checked)}
          className="mt-0.5 h-4 w-4 shrink-0 rounded border-gray-300 text-brand-primary focus:ring-brand-primary/50"
        />
        <span className="text-xs leading-relaxed text-gray-600">
          Tôi đã đọc và đồng ý với{' '}
          <Link href="/chinh-sach-bao-mat" className="text-brand-primary hover:underline">
            chính sách bảo mật
          </Link>
        </span>
      </label>

      {state?.error ? (
        <p className="rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-sm text-rose-600">
          {state.error}
        </p>
      ) : null}

      <button
        type="submit"
        disabled={isPending || !canSubmit}
        className={cn(
          AUTH_SUBMIT_BTN_CLASS,
          !canSubmit && !isPending && 'bg-gray-300 text-gray-600',
        )}
      >
        {isPending ? 'Đang xử lý…' : 'Đăng ký tài khoản'}
      </button>

      <div className="flex items-center justify-between gap-3 pt-1">
        <button
          type="button"
          onClick={onSwitchLogin ?? (() => openAuth({ mode: 'login' }))}
          className={AUTH_MODAL_FOOTER_LINK_CLASS}
        >
          Đăng nhập
        </button>
        <span className={AUTH_MODAL_FOOTER_LINK_CLASS} title="Sắp ra mắt">
          Quên mật khẩu
        </span>
      </div>
    </form>
  );
}
