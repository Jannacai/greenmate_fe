import { cn } from '@/lib/utils';
import {
  AUTH_MODAL_DIVIDER_CLASS,
  AUTH_MODAL_FORM_CLASS,
  PRIMARY_CTA_BTN_CORE_CLASS,
  PRIMARY_CTA_BTN_PILL_CLASS,
} from '@/lib/shared/breakpoints';

export { AUTH_MODAL_FORM_CLASS };
export { AuthFloatingField } from '@/components/auth/AuthFloatingField';

/** Link footer modal auth — xanh lá brand (đăng ký / quên mật khẩu) */
export const AUTH_MODAL_FOOTER_LINK_CLASS =
  'text-xs font-semibold text-brand-primary hover:underline lg:text-[13px]';

/** Nút CTA chính modal auth — đồng bộ PDP「Thêm vào giỏ」(PRIMARY_CTA_BTN_*) */
export const AUTH_SUBMIT_BTN_CLASS = cn(
  PRIMARY_CTA_BTN_PILL_CLASS,
  PRIMARY_CTA_BTN_CORE_CLASS,
  'min-h-[48px] w-full min-w-0 text-sm uppercase tracking-wide lg:min-h-[44px]',
);

/** Nút social placeholder */
export const AUTH_SOCIAL_BTN_CLASS = cn(
  'flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-gray-300',
  'bg-white text-brand-dark transition-colors',
  'hover:border-brand-primary hover:text-brand-primary',
  'disabled:cursor-not-allowed disabled:opacity-50',
  'lg:h-11 lg:w-11',
);

/**
 * @param {{ children: React.ReactNode }} props
 */
export function AuthDivider({ children = 'Hoặc' }) {
  return (
    <div className={cn('relative', AUTH_MODAL_DIVIDER_CLASS)}>
      <div className="absolute inset-0 flex items-center" aria-hidden="true">
        <div className="w-full border-t border-gray-200" />
      </div>
      <div className="relative flex justify-center">
        <span className="bg-white px-3 text-xs text-gray-500">{children}</span>
      </div>
    </div>
  );
}

/**
 * @param {{ onGoogle?: () => void, onFacebook?: () => void }} props
 */
export function AuthSocialButtons() {
  return (
    <div className="flex min-w-0 items-center justify-center gap-3">
      <button
        type="button"
        disabled
        title="Sắp ra mắt"
        className={AUTH_SOCIAL_BTN_CLASS}
        aria-label="Đăng nhập bằng Google (sắp ra mắt)"
      >
        <svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true">
          <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
          <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
          <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" />
          <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" />
        </svg>
      </button>
      <button
        type="button"
        disabled
        title="Sắp ra mắt"
        className={AUTH_SOCIAL_BTN_CLASS}
        aria-label="Đăng nhập bằng Facebook (sắp ra mắt)"
      >
        <svg width="20" height="20" viewBox="0 0 24 24" fill="#1877F2" aria-hidden="true">
          <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z" />
        </svg>
      </button>
      <button
        type="button"
        disabled
        title="Sắp ra mắt"
        className={AUTH_SOCIAL_BTN_CLASS}
        aria-label="Đăng nhập bằng mã QR (sắp ra mắt)"
      >
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
          <rect x="3" y="3" width="7" height="7" rx="1" />
          <rect x="14" y="3" width="7" height="7" rx="1" />
          <rect x="3" y="14" width="7" height="7" rx="1" />
          <path d="M14 14h2v2h-2zM18 14h3v3h-3zM14 18h2v3h-2zM18 18h1v1h-1zM20 18h1v1h-1zM20 20h1v1h-1z" fill="currentColor" stroke="none" />
        </svg>
      </button>
    </div>
  );
}

/**
 * @param {{ className?: string }} props
 */
export function AuthPromoHeader({ className }) {
  const benefits = [
    { icon: '%', label: 'Voucher ưu đãi' },
    { icon: '🎁', label: 'Quà tặng độc quyền' },
    { icon: '↺', label: 'Hoàn tiền GreenCash' },
  ];

  return (
    <header className={cn('min-w-0', className)}>
      <span className="inline-flex rounded-lg bg-brand-primary px-3 py-1 text-xs font-bold uppercase tracking-wider text-white">
        GreenClub
      </span>
      <div className="mt-3 lg:mt-2">
        <h2 className="text-base font-bold leading-snug text-brand-dark lg:text-[15px] lg:leading-snug">
          Rất nhiều đặc quyền và quyền lợi mua sắm đang chờ bạn
        </h2>
        <p className="mt-1 text-xs text-gray-600 lg:mt-0.5">
          Quyền lợi dành riêng cho bạn khi tham gia GreenClub
        </p>
      </div>
      <div className="mt-3 grid min-w-0 grid-cols-3 gap-2 lg:mt-2 lg:gap-1.5">
        {benefits.map((item) => (
          <div
            key={item.label}
            className="flex min-w-0 flex-col items-center gap-1 rounded-xl border border-gray-200 bg-white px-1.5 py-2.5 text-center lg:py-2"
          >
            <span className="text-sm font-bold text-brand-primary lg:text-[13px]" aria-hidden="true">
              {item.icon}
            </span>
            <span className="text-[10px] font-medium leading-tight text-gray-600">
              {item.label}
            </span>
          </div>
        ))}
      </div>
    </header>
  );
}
