import { cn } from '@/lib/utils';
import {
  PDP_VOUCHER_PILL_HEIGHT_CLASS,
  PDP_VOUCHER_STRIP_CODE_CLASS,
  PDP_VOUCHER_STRIP_CONTENT_CLASS,
  PDP_VOUCHER_STRIP_HEIGHT_CLASS,
  PDP_VOUCHER_STRIP_HINT_CLASS,
  PDP_VOUCHER_STRIP_NAV_BOTTOM_CLASS,
  PDP_VOUCHER_STRIP_PILL_TEXT_CLASS,
} from '@/lib/shared/breakpoints';

/** Chiều cao strip — mobile 20px · desktop 40px */
export const VOUCHER_STRIP_HEIGHT_CLASS = 'h-[20px] lg:h-[40px]';
/** @deprecated Import PDP_VOUCHER_STRIP_HEIGHT_CLASS từ breakpoints */
export const VOUCHER_STRIP_PDP_HEIGHT_CLASS = PDP_VOUCHER_STRIP_HEIGHT_CLASS;
/** @deprecated Import PDP_VOUCHER_STRIP_NAV_BOTTOM_CLASS từ breakpoints */
export const VOUCHER_STRIP_PDP_NAV_BOTTOM_CLASS = PDP_VOUCHER_STRIP_NAV_BOTTOM_CLASS;
/** Offset nút giỏ mobile/iPad — strip 20px + gap 12px = 32px từ đáy ảnh */
export const VOUCHER_STRIP_MOBILE_BOTTOM_CLASS = 'bottom-[32px]';

/** Pill promo (ô trắng) — mobile 16px · desktop 26px */
export const VOUCHER_PILL_HEIGHT_CLASS = 'h-[16px] lg:h-[26px]';
/** @deprecated Import PDP_VOUCHER_PILL_HEIGHT_CLASS từ breakpoints */
export const VOUCHER_PILL_PDP_HEIGHT_CLASS = PDP_VOUCHER_PILL_HEIGHT_CLASS;
/** PDP sidebar gợi ý — card 135×180px */
export const VOUCHER_STRIP_SIDEBAR_HEIGHT_CLASS = 'h-[20px]';
export const VOUCHER_PILL_SIDEBAR_HEIGHT_CLASS = 'h-[14px]';

const voucherStripArtSvgProps = {
  className: 'absolute inset-0 h-full w-full pointer-events-none',
  preserveAspectRatio: 'none',
  viewBox: '0 0 300 40',
  'aria-hidden': true,
};

/** Cánh phải — dùng chung mobile + desktop (mỏng, góc dưới-phải) */
const VOUCHER_STRIP_RIGHT_WING = (
  <path
    d="M300,40 H290 Q274,34 278,24 Q276,12 287,0 H300 Z"
    className="fill-teal-400"
  />
);

/**
 * Nền strip — mobile: cánh trái mỏng hơn (~14%) vì card hẹp.
 * Desktop (lg+): cánh trái rộng ~25% kiểu Coolmate.
 */
function VoucherStripArtBackground({ narrowOnly = false }) {
  return (
    <>
      <svg {...voucherStripArtSvgProps} className={cn(voucherStripArtSvgProps.className, narrowOnly ? 'block' : 'lg:hidden')}>
        <path
          d="M0,0 H44 Q60,20 44,40 H0 Z"
          className="fill-emerald-500"
        />
        {VOUCHER_STRIP_RIGHT_WING}
        <path
          d="M44,0 H287 Q279,11 281,20 Q283,29 290,40 H44 Q32,20 44,0 Z"
          className="fill-brand-primary"
        />
      </svg>
      {!narrowOnly && (
        <svg {...voucherStripArtSvgProps} className={cn(voucherStripArtSvgProps.className, 'hidden lg:block')}>
          <path
            d="M0,0 H76 Q102,20 76,40 H0 Z"
            className="fill-emerald-500"
          />
          {VOUCHER_STRIP_RIGHT_WING}
          <path
            d="M76,0 H287 Q279,11 281,20 Q283,29 290,40 H76 Q50,20 76,0 Z"
            className="fill-brand-primary"
          />
        </svg>
      )}
    </>
  );
}

/**
 * Strip voucher dưới ảnh ProductCard — dùng chung SSR + client.
 * Mobile/iPad: chỉ pill mô tả (desc). Desktop (lg+): mã + desc.
 *
 * @param {{ voucher?: { code?: string, text?: string } | null, hidden?: boolean, compact?: boolean, variant?: 'card' | 'pdp' | 'sidebar', layout?: 'overlay' | 'stack', className?: string, 'aria-hidden'?: boolean }} props
 */
export default function ProductVoucherStrip({
  voucher,
  hidden = false,
  compact = false,
  variant = 'card',
  layout = 'overlay',
  className,
  'aria-hidden': ariaHidden,
}) {
  if (!voucher) return null;

  const isPdp = variant === 'pdp';
  const isSidebar = variant === 'sidebar';
  const isCode = Boolean(voucher.code);
  const code = voucher.code?.trim() || '';
  const title = voucher.text?.trim() || '';

  if (!isCode && !title) return null;

  const hintSz = isSidebar
    ? 'text-[6px] leading-none'
    : isPdp
      ? PDP_VOUCHER_STRIP_HINT_CLASS
      : compact ? 'text-[8px]' : 'text-[7px] lg:text-[9px]';
  const codeSz = isSidebar
    ? 'text-[7px] leading-none'
    : isPdp
      ? PDP_VOUCHER_STRIP_CODE_CLASS
      : compact ? 'text-[10px]' : 'text-[10px] lg:text-xs';
  const pillTextSz = isSidebar
    ? 'text-[7px] leading-none'
    : isPdp
      ? PDP_VOUCHER_STRIP_PILL_TEXT_CLASS
      : compact ? 'text-[9px]' : 'text-[9px] lg:text-[14px]';

  const pillClass = cn(
    'relative z-10 inline-flex items-center justify-center rounded-full bg-white',
    isPdp
      ? 'w-fit max-w-full min-w-0 shrink-0 self-center px-3 md:px-4 lg:px-4 py-1 max-md:py-0.5 lg:py-1.5'
      : 'max-w-full shrink-0',
    !isPdp && 'shrink-0',
    isPdp
      ? PDP_VOUCHER_PILL_HEIGHT_CLASS
      : isSidebar
        ? VOUCHER_PILL_SIDEBAR_HEIGHT_CLASS
        : VOUCHER_PILL_HEIGHT_CLASS,
    !isPdp && (isSidebar
      ? 'w-fit min-w-0 flex-1 px-1'
      : 'w-fit px-2 lg:min-w-0 lg:w-auto lg:flex-1'),
    pillTextSz,
    isPdp
      ? 'font-bold uppercase leading-[1.1] text-brand-primary text-center whitespace-nowrap truncate'
      : 'font-bold uppercase leading-none text-brand-primary truncate text-center whitespace-nowrap',
  );

  const stripShellClass = cn(
    layout === 'stack' ? 'relative w-full' : 'absolute bottom-0 inset-x-0',
    'z-10 overflow-hidden',
    isPdp && 'w-full min-w-0',
    isPdp
      ? PDP_VOUCHER_STRIP_HEIGHT_CLASS
      : isSidebar
        ? VOUCHER_STRIP_SIDEBAR_HEIGHT_CLASS
        : VOUCHER_STRIP_HEIGHT_CLASS,
    'transition-opacity duration-200',
    hidden ? 'opacity-0 pointer-events-none' : 'opacity-100',
    className,
  );

  const stripContentClass = cn(
    'relative z-10 h-full w-full items-center',
    isPdp
      ? cn(
          PDP_VOUCHER_STRIP_CONTENT_CLASS,
          'flex items-center gap-x-1.5 md:gap-x-2 lg:gap-x-2 min-w-0 overflow-hidden',
        )
      : cn('flex', isSidebar
        ? 'px-1 gap-0.5'
        : compact ? 'px-1.5 gap-1' : 'px-1.5 gap-1 lg:px-3 lg:gap-2'),
  );

  const pdpCodeColumnClass =
    'flex shrink-0 flex-col justify-center leading-none';
  const pdpCodeTextClass = cn(
    codeSz,
    'font-bold uppercase tracking-wide text-white whitespace-nowrap',
  );
  const pdpDescWrapClass =
    'flex flex-1 min-w-0 items-center justify-center self-stretch h-full overflow-hidden';
  const pdpDividerClass = cn(
    'w-px shrink-0 self-stretch bg-white/30',
    !isPdp && !isSidebar && 'hidden lg:block',
  );

  if (!isCode) {
    return (
      <div className={stripShellClass} aria-hidden={ariaHidden}>
        <VoucherStripArtBackground narrowOnly={isSidebar} />
        <div className={cn(stripContentClass, 'justify-center')}>
          <span
            className={cn(
              pillTextSz,
              'w-full min-w-0 truncate text-center font-bold uppercase leading-none tracking-wide text-white px-1',
            )}
            title={title}
          >
            {title}
          </span>
        </div>
      </div>
    );
  }

  /** Có mã nhưng không có desc — chỉ hiện strip trên desktop (card) hoặc mọi viewport (pdp) */
  if (!title) {
    return (
      <div className={cn(stripShellClass, !isPdp && !isSidebar && 'hidden lg:block')} aria-hidden={ariaHidden}>
        <VoucherStripArtBackground narrowOnly={isSidebar} />
        <div className={stripContentClass}>
          <div className={cn(
            'flex min-w-0 shrink-0 flex-col justify-center leading-none',
            isPdp ? pdpCodeColumnClass : 'w-full',
          )}>
            <span className={cn(hintSz, (isPdp || isSidebar) ? 'mb-px' : 'mb-0.5', 'block font-normal uppercase tracking-wide text-white/70')}>
              nhập mã
            </span>
            <span
              className={isPdp ? pdpCodeTextClass : cn(codeSz, 'w-full truncate font-bold uppercase tracking-wide text-white')}
              title={code}
            >
              {code}
            </span>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className={stripShellClass} aria-hidden={ariaHidden}>
      <VoucherStripArtBackground narrowOnly={isSidebar} />
      <div className={cn(stripContentClass, !isPdp && !isSidebar && 'justify-center lg:justify-start')}>
        <div className={cn(
          'min-w-0 shrink-0 flex-col justify-center leading-none',
          isSidebar
            ? 'flex w-[36%] max-w-[36%]'
            : isPdp
              ? cn('flex', pdpCodeColumnClass)
              : 'hidden lg:flex w-[34%] max-w-[34%]',
        )}>
          <span className={cn(
            hintSz,
            (isPdp || isSidebar) ? 'mb-px' : 'mb-0.5',
            'block font-normal uppercase tracking-wide text-white/70',
          )}>
            nhập mã
          </span>
          <span
            className={isPdp ? pdpCodeTextClass : cn(codeSz, 'w-full truncate font-bold uppercase tracking-wide text-white')}
            title={code}
          >
            {code}
          </span>
        </div>

        <span className={pdpDividerClass} aria-hidden="true" />
        {isPdp ? (
          <div className={pdpDescWrapClass}>
            <span className={pillClass} title={title}>
              {title}
            </span>
          </div>
        ) : (
          <span className={pillClass} title={title}>
            {title}
          </span>
        )}
      </div>
    </div>
  );
}
