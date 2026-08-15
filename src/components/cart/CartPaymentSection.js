'use client';

import { cn } from '@/lib/utils';
import { PAYMENT_METHODS } from '@/lib/cart/cartPageUtils';
import {
  CART_PAYMENT_SECTION_CLASS,
  CART_PAYMENT_TITLE_CLASS,
} from '@/lib/shared/breakpoints';

/**
 * @param {{
 *   paymentMethod: string;
 *   onChange: (id: string) => void;
 * }} props
 */
export default function CartPaymentSection({ paymentMethod, onChange }) {
  return (
    <section className={CART_PAYMENT_SECTION_CLASS}>
      <h2 className={CART_PAYMENT_TITLE_CLASS}>
        <span className="lg:hidden">Hình thức thanh toán</span>
        <span className="hidden lg:inline">Phương thức thanh toán</span>
      </h2>
      <ul className="mt-4 space-y-2">
        {PAYMENT_METHODS.map((method) => {
          const active = paymentMethod === method.id;
          return (
            <li key={method.id}>
              <button
                type="button"
                onClick={() => onChange(method.id)}
                className={cn(
                  'flex w-full items-start gap-3 rounded-xl border px-3 py-3 text-left transition-colors',
                  active
                    ? 'border-gray-300 bg-brand-gray lg:border-brand-primary lg:bg-brand-primary/5'
                    : 'border-gray-300 bg-white hover:border-brand-primary hover:text-brand-primary',
                )}
              >
                <span
                  className={cn(
                    'mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded-full border',
                    active ? 'border-brand-primary' : 'border-gray-400',
                  )}
                  aria-hidden="true"
                >
                  {active ? <span className="h-2 w-2 rounded-full bg-brand-primary" /> : null}
                </span>
                <span className="min-w-0">
                  <span className="flex items-center gap-2">
                    {method.id === 'cod' ? (
                      <span
                        className="flex h-7 w-9 shrink-0 items-center justify-center rounded border border-gray-300 bg-white text-[9px] font-bold text-brand-dark"
                        aria-hidden="true"
                      >
                        COD
                      </span>
                    ) : null}
                    <span className="block text-sm font-semibold text-brand-dark">{method.label}</span>
                  </span>
                  <span className="mt-0.5 block text-xs text-gray-500">{method.description}</span>
                </span>
              </button>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
