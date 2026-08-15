'use client';

import { CART_CHECKBOX_BOX_CLASS, CART_CHECKBOX_INNER_CLASS } from '@/lib/shared/breakpoints';
import { cn } from '@/lib/utils';

/**
 * Checkbox chọn SP giỏ hàng — Coolmate: viền xanh + ô vuông xanh bên trong.
 *
 * @param {import('react').InputHTMLAttributes<HTMLInputElement>} props
 */
export default function CartCheckbox({ className, disabled, ...props }) {
  return (
    <span
      className={cn(
        'relative inline-flex h-5 w-5 shrink-0',
        disabled && 'opacity-40',
        className,
      )}
    >
      <input
        type="checkbox"
        disabled={disabled}
        className="peer absolute inset-0 z-10 h-full w-full cursor-pointer opacity-0 disabled:cursor-not-allowed"
        {...props}
      />
      <span
        className={CART_CHECKBOX_BOX_CLASS}
        aria-hidden="true"
      >
        <span className={CART_CHECKBOX_INNER_CLASS} />
      </span>
    </span>
  );
}
