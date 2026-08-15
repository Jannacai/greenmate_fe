import { cn } from '@/lib/utils';

/**
 * Dấu tick đặt hàng thành công — vòng tròn pop + nét tick vẽ dần (SVG stroke-dash).
 * Animation: `globals.css` — `.checkout-success-check-icon` / `.checkout-success-check-path`.
 *
 * @param {{ className?: string }} props
 */
export default function CheckoutSuccessCheckIcon({ className }) {
  return (
    <div
      className={cn(
        'checkout-success-check-icon',
        'mx-auto flex h-16 w-16 lg:h-[4.5rem] lg:w-[4.5rem] items-center justify-center rounded-full',
        'bg-emerald-50 text-green-600',
        className,
      )}
      aria-hidden="true"
    >
      <svg
        viewBox="4 6 16 12"
        fill="none"
        className="h-11 w-11 lg:h-12 lg:w-12"
        aria-hidden="true"
      >
        <path
          className="checkout-success-check-path"
          d="M5 13l4 4L19 7"
          pathLength="1"
          stroke="currentColor"
          strokeWidth="3"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    </div>
  );
}
