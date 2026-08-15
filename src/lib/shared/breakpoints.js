import { PAGE_GUTTER_MOBILE_PX } from '@/lib/shared/pageLayout';

/**
 * Breakpoint chuẩn GreenMate — 2 tầng layout.
 *
 * Mobile layout (phone + iPad): < 1024px — mặc định, KHÔNG dùng md: để đổi layout.
 * Desktop layout: ≥ 1024px — prefix `lg:`.
 *
 * iPad tuân theo mobile: header icon, grid 2 cột, story fixed, hero ảnh mobile API…
 */
export const BREAKPOINT_LG = 1024;

/**
 * Primary commerce CTA — nguồn sự thật màu nút chủ đạo (đồng bộ PDP「Thêm vào giỏ」).
 * | Nền | brand-accent-deep #23160F |
 * | Chữ | text-white |
 * KHÔNG dùng `bg-brand-dark` (#1A1A1A — chỉ chữ) cho pill CTA commerce.
 */
export const PRIMARY_CTA_BTN_CORE_CLASS =
  'bg-brand-accent-deep text-white transition-opacity hover:opacity-90 active:opacity-80 disabled:opacity-50 disabled:cursor-not-allowed';

export const PRIMARY_CTA_BTN_PILL_CLASS =
  'flex items-center justify-center rounded-full font-bold';

/** @type {Record<string, string>} */
export const MEDIA_QUERY = {
  /** Phone + iPad — cùng mobile layout */
  mobileLayout: `(max-width: ${BREAKPOINT_LG - 1}px)`,
  desktop: `(min-width: ${BREAKPOINT_LG}px)`,
  /** @deprecated Dùng mobileLayout — giữ alias hook cũ */
  mobile: `(max-width: ${BREAKPOINT_LG - 1}px)`,
  /** iPad trong vùng mobile layout (768–1023) — chỉ khi cần detect thiết bị */
  ipad: `(min-width: 768px) and (max-width: ${BREAKPOINT_LG - 1}px)`,
};

/**
 * MainHeader icon buttons — mobile + iPad (<lg). Hàng header cao 52px.
 * Menu/cart 52×52 · search/auth 42×52 (Coolmate).
 */
export const HEADER_MOBILE_ICON_BTN_BASE_CLASS =
  'inline-flex items-center justify-center shrink-0 h-[52px] hover:text-brand-primary transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-primary/50';
export const HEADER_MOBILE_ICON_BTN_MENU_CLASS = `${HEADER_MOBILE_ICON_BTN_BASE_CLASS} w-[52px]`;
export const HEADER_MOBILE_ICON_BTN_SEARCH_CLASS = `${HEADER_MOBILE_ICON_BTN_BASE_CLASS} w-[42px]`;
export const HEADER_MOBILE_ICON_BTN_AUTH_CLASS = `${HEADER_MOBILE_ICON_BTN_BASE_CLASS} w-[42px]`;
export const HEADER_MOBILE_ICON_BTN_CART_CLASS = `${HEADER_MOBILE_ICON_BTN_BASE_CLASS} relative w-[52px]`;

/** Badge giỏ header — hiển thị tổng số lượng thực (không cap 9+). */
export const CART_HEADER_BADGE_BASE_CLASS =
  'flex h-4 min-w-4 items-center justify-center rounded-full bg-red-500 px-1 text-[10px] font-bold leading-none text-white tabular-nums whitespace-nowrap';
export const CART_HEADER_BADGE_MOBILE_CLASS =
  `absolute top-[10px] right-[10px] ${CART_HEADER_BADGE_BASE_CLASS}`;
export const CART_HEADER_BADGE_DESKTOP_CLASS =
  `absolute -top-1.5 -right-1.5 ${CART_HEADER_BADGE_BASE_CLASS}`;

/** Header auth — SVG guest khớp cart 22px · avatar PNG 64px gốc, hiển thị 28px (bù padding asset) */
export const HEADER_AUTH_ICON_PX = 22;
export const HEADER_AUTH_AVATAR_SRC = '/images/avatar/user.png';
export const HEADER_AUTH_AVATAR_SRC_PX = 64;
export const HEADER_AUTH_AVATAR_DISPLAY_PX = 28;

/**
 * Topbar — strip utility trên Header (nâu đất nhạt hơn PromotionBar).
 * Phối: nền `brand-primary-light` · chữ kem · hover `brand-accent` (vàng nâu hạt).
 */
export const TOPBAR_SHELL_CLASS =
  'bg-brand-primary-light text-brand-light text-xs uppercase tracking-wide lg:text-[13px]';

export const TOPBAR_LINK_CLASS =
  'font-semibold text-brand-light/90 transition-colors duration-200 hover:text-brand-accent';

export const TOPBAR_DIVIDER_CLASS = 'divide-brand-light/20';

/**
 * PromotionBar — marquee khuyến mãi (desktop Header + mobile StoryMenu).
 * Phối: nền `brand-primary` (#6B4E3D) — **đậm hơn Topbar** · chữ trắng.
 */
export const PROMOTION_BAR_SHELL_CLASS =
  'bg-brand-primary text-white text-center text-xs font-semibold uppercase tracking-wide py-2 px-4 overflow-hidden lg:text-sm';

export const PROMOTION_BAR_MESSAGE_CLASS = 'inline-block animate-slide-up-in';

/**
 * Footer site — nền đà đậm (accent-deep #23160F), chữ kem mờ.
 */
export const FOOTER_SHELL_CLASS = 'bg-brand-accent-deep text-white/80';

/** Icon mạng xã hội footer — nền trắng, glyph màu thương hiệu từng nền tảng */
export const FOOTER_SOCIAL_LINK_CLASS =
  'flex items-center justify-center w-9 h-9 rounded-full ' +
  'bg-white shadow-sm ' +
  'hover:brightness-110 hover:scale-105 ' +
  'transition-all duration-200';

/**
 * NavigationProgress — thanh trên cùng khi chuyển trang (cam YouTube #FF6600).
 */
export const NAVIGATION_PROGRESS_BAR_CLASS =
  'h-full w-full origin-left bg-brand-loading shadow-[0_0_10px_rgba(255,102,0,0.55)] transition-[transform] duration-300 ease-out will-change-transform';

/**
 * MainHeader desktop — ô search pill chỉ xl+ (1280px); lg–1279 chỉ icon.
 * Dùng `xl:` thay `min-[1280px]:` để tránh xung đột `lg:inline-flex` vs `hidden`.
 */
export const HEADER_DESKTOP_SEARCH_MIN_PX = 1280;

export const HEADER_DESKTOP_SEARCH_INPUT_WRAP_CLASS =
  'relative hidden h-[48px] w-[280px] shrink-0 xl:block';

export const HEADER_DESKTOP_SEARCH_ICON_BTN_CLASS =
  'hidden lg:inline-flex xl:hidden items-center justify-center shrink-0 min-h-[44px] min-w-[44px] text-brand-dark hover:text-brand-primary transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-primary/50';

/** Auth + cart desktop — cùng hit area 44px, căn giữa icon (tránh lệch baseline SVG) */
export const HEADER_DESKTOP_ACTION_ICON_BTN_CLASS =
  'inline-flex shrink-0 items-center justify-center min-h-[44px] min-w-[44px] leading-none text-brand-dark hover:text-brand-primary transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-primary/50';

/** Account menu popover header — dropdown dưới avatar (Coolmate) */
export const AUTH_ACCOUNT_MENU_PANEL_SPEC = {
  widthPx: 260,
};

export const AUTH_ACCOUNT_MENU_PANEL_SHELL_CLASS =
  'relative flex w-full flex-col overflow-hidden rounded-2xl border border-gray-200 bg-white py-1 shadow-xl';

export const AUTH_ACCOUNT_MENU_ITEM_CLASS =
  'flex min-h-[44px] w-full items-center px-4 text-sm font-medium text-brand-dark transition-colors hover:bg-brand-gray';

export const AUTH_ACCOUNT_MENU_ITEM_DISABLED_CLASS =
  'flex min-h-[44px] w-full cursor-not-allowed items-center px-4 text-sm font-medium text-gray-400';

/** Hub tài khoản mobile — slide từ phải, full chiều cao màn hình */
export const ACCOUNT_MOBILE_HUB_BACKDROP_CLASS =
  'fixed inset-0 z-[79] bg-brand-dark/35 transition-opacity duration-300 ease-out motion-reduce:transition-none';
export const ACCOUNT_MOBILE_HUB_PANEL_CLASS =
  'account-mobile-hub-panel fixed inset-0 z-[80] flex h-full min-h-[100dvh] w-full flex-col overflow-y-auto bg-white transition-transform duration-300 ease-[cubic-bezier(0.32,0.72,0,1)] will-change-transform motion-reduce:transition-none';
export const ACCOUNT_MOBILE_HUB_PANEL_OPEN_CLASS = 'translate-x-0';
export const ACCOUNT_MOBILE_HUB_PANEL_CLOSED_CLASS = 'translate-x-full pointer-events-none';
export const ACCOUNT_MOBILE_HUB_GREETING_SECTION_CLASS =
  'relative border-b border-gray-100 px-4 py-5 pr-14';
export const ACCOUNT_MOBILE_HUB_GREETING_TITLE_CLASS =
  'text-2xl font-bold text-brand-dark line-clamp-2';
export const ACCOUNT_MOBILE_HUB_GREETING_BADGE_CLASS =
  'mt-2 inline-flex items-center gap-1.5 text-sm font-bold text-brand-primary';
/** Đồng bộ AUTH_MODAL_CLOSE_BTN_CLASS — touch 44px trên mobile */
export const ACCOUNT_MOBILE_HUB_CLOSE_BTN_CLASS =
  'absolute right-3 top-3 z-10 flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-brand-dark text-white shadow-lg transition-opacity hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-primary/50';
export const ACCOUNT_MOBILE_HUB_MENU_LIST_CLASS = 'flex flex-col gap-2 px-4 pb-8 pt-2';
export const ACCOUNT_MOBILE_HUB_MENU_ROW_CLASS =
  'flex h-[50px] w-full items-center gap-3 rounded-xl border border-gray-200 bg-white px-4 text-left text-sm font-semibold text-brand-dark transition-colors active:bg-brand-gray hover:border-brand-primary hover:text-brand-primary';
export const ACCOUNT_MOBILE_HUB_MENU_ROW_DISABLED_CLASS =
  'flex h-[50px] w-full cursor-not-allowed items-center gap-3 rounded-xl border border-gray-200 bg-white px-4 text-left text-sm font-semibold text-gray-400';
/** Mobile hub — box 30×30px, bo góc 12px, glyph md 18px */
export const ACCOUNT_MOBILE_HUB_MENU_ICON_CLASS =
  'flex h-[30px] w-[30px] shrink-0 items-center justify-center rounded-[12px] bg-brand-dark text-white';
export const ACCOUNT_MOBILE_HUB_MENU_ICON_DISABLED_CLASS =
  'flex h-[30px] w-[30px] shrink-0 items-center justify-center rounded-[12px] bg-gray-300 text-white';
export const ACCOUNT_MOBILE_HUB_MENU_ARROW_CLASS = 'ml-auto shrink-0 text-lg text-gray-400';

/**
 * Trang tài khoản — layout Coolmate-like (sidebar + panel nội dung).
 */
export const ACCOUNT_SHELL_CLASS = 'min-h-[60vh] bg-brand-gray py-6 lg:py-10';
export const ACCOUNT_PAGE_STACK_CLASS = 'flex flex-col gap-4 lg:gap-6';
/** Box chào trên cùng — desktop only; mobile dùng hub auth (ẩn trên <1024px). */
export const ACCOUNT_GREETING_CARD_CLASS =
  'hidden rounded-2xl border border-gray-200 bg-white px-5 py-5 lg:block lg:px-8 lg:py-6';
export const ACCOUNT_GREETING_TITLE_CLASS =
  'text-2xl font-bold text-brand-dark lg:text-[28px]';
export const ACCOUNT_TIER_BADGE_ROW_CLASS = 'mt-2 flex items-center gap-1.5 text-sm';
export const ACCOUNT_TIER_BADGE_LABEL_CLASS = 'font-bold text-[#0066FF]';
export const ACCOUNT_TIER_BADGE_ICON_CLASS =
  'inline-flex h-5 w-5 items-center justify-center rounded bg-[#0066FF] text-[10px] text-white';
export const ACCOUNT_LAYOUT_CLASS =
  'flex flex-col gap-4 lg:flex-row lg:items-start lg:gap-[68px]';
/** Desktop — sticky: menu cố định khi scroll panel; nhả khi bottom menu = bottom panel (Coolmate-like). */
export const ACCOUNT_SIDEBAR_STICKY_CLASS = 'lg:sticky lg:top-[88px] lg:self-start';
export const ACCOUNT_SIDEBAR_CLASS =
  'hidden w-full lg:block lg:w-[min(100%,300px)] lg:shrink-0';
export const ACCOUNT_NAV_STACK_CLASS = 'flex flex-col gap-2';
export const ACCOUNT_NAV_ITEM_BASE_CLASS =
  'flex h-[50px] w-full items-center gap-3 rounded-xl border px-4 text-sm font-semibold transition-colors duration-150';
export const ACCOUNT_NAV_ITEM_ACTIVE_CLASS =
  'border-brand-accent-deep bg-brand-accent-deep text-white';
export const ACCOUNT_NAV_ITEM_INACTIVE_CLASS =
  'border-gray-200 bg-white text-brand-dark hover:border-brand-primary hover:text-brand-primary';
export const ACCOUNT_NAV_ITEM_SOON_CLASS =
  'border-gray-200 bg-white text-gray-400 cursor-not-allowed';
/** Sidebar desktop — box 30×30px, bo góc 12px, glyph md 18px */
export const ACCOUNT_NAV_ICON_WRAP_CLASS =
  'flex h-[30px] w-[30px] shrink-0 items-center justify-center rounded-[12px] bg-brand-dark text-white';
export const ACCOUNT_NAV_ICON_WRAP_ACTIVE_CLASS =
  'bg-white/20 text-white';
export const ACCOUNT_NAV_ARROW_CLASS = 'ml-auto shrink-0 opacity-70';
/** Panel nội dung auth — mobile: phẳng (không border/padding); desktop: card trắng. */
export const ACCOUNT_CONTENT_PANEL_CLASS =
  'min-w-0 flex-1 lg:rounded-2xl lg:border lg:border-gray-200 lg:bg-white lg:p-8 xl:p-10';
/** Khối section trong trang chi tiết auth (đơn hàng, v.v.) — mobile không viền/hộp. */
export const ACCOUNT_INNER_SECTION_CLASS =
  'lg:rounded-xl lg:border lg:border-gray-200 lg:bg-white lg:p-5';
/** Empty state trong panel auth — mobile phẳng. */
export const ACCOUNT_EMPTY_STATE_CLASS =
  'py-12 text-center lg:rounded-xl lg:border lg:border-dashed lg:border-gray-200 lg:bg-white lg:px-4';
export const ACCOUNT_SECTION_TITLE_CLASS = 'text-xl font-bold text-brand-dark lg:text-[28px]';
/** Hàng tiêu đề section + CTA (vd. Sổ địa chỉ + Thêm địa chỉ). */
export const ACCOUNT_SECTION_HEADER_ROW_CLASS =
  'flex items-center justify-between gap-3';
export const ACCOUNT_ADDRESS_ADD_BTN_CLASS =
  'inline-flex h-11 shrink-0 items-center justify-center gap-1.5 whitespace-nowrap rounded-sm border border-brand-primary bg-white px-3 text-xs font-medium text-brand-primary transition-colors hover:bg-brand-light/50 lg:gap-2 lg:px-4 lg:text-sm';
export const ACCOUNT_SECTION_DIVIDER_CLASS = 'my-8 border-t border-gray-100 lg:my-10';
export const ACCOUNT_SUBSECTION_TITLE_CLASS = 'text-base font-bold text-brand-dark lg:text-lg';
export const ACCOUNT_FIELD_ROW_CLASS =
  'flex flex-row items-start gap-4 border-b border-gray-100 py-4 last:border-b-0 lg:gap-8';
export const ACCOUNT_FIELD_LABEL_CLASS =
  'shrink-0 text-sm font-medium text-gray-500 lg:w-[168px]';
export const ACCOUNT_FIELD_VALUE_CLASS = 'min-w-0 flex-1 text-sm font-semibold text-brand-dark';
export const ACCOUNT_FIELD_HINT_CLASS = 'text-sm font-medium text-gray-400';
export const ACCOUNT_UPDATE_BTN_CLASS =
  'mt-5 inline-flex min-h-[44px] items-center justify-center rounded-full border-2 border-brand-dark px-10 text-xs font-bold uppercase tracking-wider text-brand-dark transition-colors hover:bg-brand-dark hover:text-white disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:bg-transparent disabled:hover:text-brand-dark';

/** Tab lọc trạng thái đơn — icon trên, nhãn dưới (Coolmate-like). */
export const ORDER_STATUS_FILTER_ICON_CLASS =
  'h-9 w-9 shrink-0 object-contain lg:h-10 lg:w-10';
export const ORDER_STATUS_FILTER_ROW_CLASS =
  'flex items-stretch gap-2 overflow-x-auto pb-1';
export const ORDER_STATUS_FILTER_TAB_BASE_CLASS =
  'flex h-full min-w-[84px] shrink-0 flex-col items-center justify-center gap-1.5 rounded-xl px-2 py-2.5 text-center text-[10px] font-medium leading-none transition-colors lg:min-w-[100px] lg:gap-2 lg:px-3 lg:py-3 lg:text-xs';
export const ORDER_STATUS_FILTER_TAB_LABEL_CLASS =
  'inline-flex w-full items-center justify-center gap-1 whitespace-nowrap text-center leading-none';
export const ORDER_STATUS_FILTER_TAB_LABEL_COUNT_CLASS =
  'inline-flex min-h-4 min-w-4 shrink-0 items-center justify-center rounded-full bg-red-500 px-1 text-[9px] font-bold leading-none text-white lg:min-h-[18px] lg:min-w-[18px] lg:text-[10px]';
export const ORDER_STATUS_FILTER_TAB_ACTIVE_CLASS =
  'font-semibold text-brand-dark';
export const ORDER_STATUS_FILTER_TAB_INACTIVE_CLASS =
  'font-normal text-gray-400 hover:text-brand-primary';
export const ORDER_STATUS_FILTER_TAB_ICON_WRAP_CLASS =
  'relative inline-flex shrink-0';
export const ORDER_STATUS_FILTER_TAB_COUNT_CLASS =
  'absolute -right-0.5 -top-0.5 flex min-h-4 min-w-4 items-center justify-center rounded-full bg-red-500 px-1 text-[9px] font-bold leading-none text-white lg:-right-1 lg:-top-1 lg:min-h-[18px] lg:min-w-[18px] lg:text-[10px]';

/**
 * Cart line item — Coolmate reference sizing (§VI-B J).
 * | iPhone SE 375 | 102 × 136 |
 * | iPhone 12 Pro 390 | 102 × 136 |
 * | iPad Mini 768 | 102 × 136 |
 * | iPad Air 820 | 102 × 136 |
 * | Desktop 1024×1440 | 102 × 136 |
 * | Desktop wide 1535×730 | 102 × 136 |
 * ratio 102/136 ≈ 0.75 → aspect 3/4 · width cố định mọi viewport
 * Typography: tên 16px · biến thể 14px (mọi viewport)
 */
export const CART_ITEM_IMAGE_SPEC = {
  mobile: { w: 102, h: 136 },
  desktop: { w: 102, h: 136 },
  aspectClass: 'aspect-[3/4]',
  widthClass: 'w-[102px]',
  heightClass: 'h-[136px]',
  wrapperClass:
    'relative shrink-0 w-[102px] h-[136px] overflow-hidden rounded-lg bg-brand-light',
};

export const CART_ITEM_IMAGE_SIZES = '102px';

/** Skeleton ảnh dòng giỏ — khớp 102×136 (§VI-C B) */
export const CART_ITEM_IMAGE_SKELETON_CLASS =
  'shrink-0 w-[102px] h-[136px] rounded-lg bg-gray-200 animate-pulse';

/** Tên SP — 16px mobile medium · desktop bold */
export const CART_ITEM_NAME_CLASS =
  'text-base font-medium text-brand-dark line-clamp-2 min-w-0 lg:font-bold';

/** Biến thể — 14px (`text-sm`) mọi viewport, không scale `lg:` */
export const CART_ITEM_VARIANT_CLASS =
  'mt-0.5 text-sm font-medium text-gray-600 truncate min-w-0';

/** Giá bán dòng giỏ — 16px mobile medium · desktop bold */
export const CART_ITEM_PRICE_CLASS =
  'text-base font-medium text-brand-dark whitespace-nowrap flex-shrink-0 lg:font-bold';

/** Giá gốc gạch ngang — 14px (`text-sm`) mobile + desktop */
export const CART_ITEM_ORIGINAL_PRICE_CLASS =
  'text-sm text-gray-400 line-through whitespace-nowrap flex-shrink-0';

/**
 * Pill dropdown biến thể dòng giỏ — Coolmate.
 * Mobile 32px · desktop 40px · rộng theo nội dung (`w-fit`).
 */
export const CART_ITEM_VARIANT_DROPDOWN_SPEC = {
  mobile: { h: 32 },
  desktop: { h: 40 },
};

export const CART_ITEM_VARIANT_DROPDOWN_CLASS =
  'h-8 lg:h-10 w-fit max-w-full [field-sizing:content] appearance-none rounded-full border border-gray-200 bg-brand-gray pl-3 pr-8 text-sm font-medium text-brand-dark whitespace-nowrap focus:border-brand-primary focus:outline-none focus:ring-2 focus:ring-brand-primary/50 disabled:opacity-40';

export const CART_ITEM_VARIANT_DROPDOWN_WRAPPER_CLASS =
  'relative inline-flex max-w-full min-w-0';

/** Mobile: dropdown biến thể đầu tiên = rộng ô số lượng (93px) */
export const CART_ITEM_VARIANT_DROPDOWN_FIRST_MOBILE_WRAPPER_CLASS =
  'w-[93px] shrink-0';

export const CART_ITEM_VARIANT_DROPDOWN_FIRST_MOBILE_SELECT_CLASS =
  'w-full max-w-full truncate [field-sizing:fixed]';

/** Mobile: biến thể hàng trên · ô − 1 + hàng dưới */
export const CART_ITEM_MOBILE_CONTROLS_STACK_CLASS =
  'mt-2 flex flex-col items-start gap-2';

/** Hàng pill biến thể mobile (có thể 1–2 dropdown ngang) */
export const CART_ITEM_MOBILE_VARIANTS_ROW_CLASS =
  'flex flex-wrap items-center gap-2';

/** Nút Xóa dưới ảnh SP — trang giỏ */
export const CART_ITEM_DELETE_BTN_CLASS =
  'inline-flex w-fit shrink-0 self-start min-h-[44px] items-center gap-1 px-0.5 text-sm font-medium text-gray-500 hover:text-rose-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-primary/50';

/** Mini popover + trang giỏ dùng chung spec ảnh / typography dòng SP */
export const CART_MINI_ITEM_IMAGE_SPEC = CART_ITEM_IMAGE_SPEC;
export const CART_MINI_ITEM_IMAGE_SIZES = CART_ITEM_IMAGE_SIZES;
export const CART_MINI_ITEM_NAME_CLASS = CART_ITEM_NAME_CLASS;
export const CART_MINI_ITEM_VARIANT_CLASS = CART_ITEM_VARIANT_CLASS;
export const CART_MINI_ITEM_PRICE_CLASS = CART_ITEM_PRICE_CLASS;
export const CART_MINI_ITEM_ORIGINAL_PRICE_CLASS = CART_ITEM_ORIGINAL_PRICE_CLASS;
export const CART_MINI_ITEM_QUANTITY_CLASS =
  'text-sm text-gray-400 whitespace-nowrap flex-shrink-0';

/**
 * Cart mini popover panel — Coolmate reference.
 * Rộng 398px · cao tối đa 460px · cao tối thiểu theo nội dung.
 */
export const CART_MINI_PANEL_SPEC = {
  widthPx: 398,
  maxHeightPx: 460,
};

export const CART_MINI_PANEL_SHELL_CLASS =
  'relative flex w-full max-w-[398px] flex-col overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-xl max-h-[460px]';

/**
 * Cart page sticky bar — desktop 80px · mobile bước giỏ (giá + TIẾP THEO) 58px.
 */
export const CART_STICKY_BAR_HEIGHT_PX = 80;
export const CART_STICKY_BAR_MOBILE_CART_HEIGHT_PX = 58;
/** Checkout mobile — một hàng 58px (giá + ĐẶT HÀNG) */
export const CART_STICKY_BAR_MOBILE_CHECKOUT_HEIGHT_PX = 58;
/** Hàng meta checkout mobile — COD + voucher */
export const CART_STICKY_BAR_MOBILE_CHECKOUT_META_HEIGHT_PX = 44;
export const CART_STICKY_BAR_MOBILE_CHECKOUT_TOTAL_HEIGHT_PX =
  CART_STICKY_BAR_MOBILE_CHECKOUT_META_HEIGHT_PX + CART_STICKY_BAR_MOBILE_CHECKOUT_HEIGHT_PX;

export const CART_STICKY_BAR_MOBILE_CHECKOUT_META_ROW_CLASS =
  'mx-auto flex h-[44px] w-full max-w-[1440px] items-center border-b border-gray-200 bg-[#eef1f8] px-3';

export const CART_STICKY_BAR_SHELL_CLASS =
  'fixed inset-x-0 bottom-0 z-40 border-t border-gray-200 bg-white';
export const CART_STICKY_BAR_ROW_CLASS =
  'mx-auto flex h-[80px] w-full max-w-[1440px] lg:mx-0 lg:max-w-none';

/** Mobile bước giỏ — một hàng 58px: tổng tiền | TIẾP THEO */
export const CART_STICKY_BAR_MOBILE_CART_ROW_CLASS =
  'mx-auto flex h-[58px] w-full max-w-[1440px]';
export const CART_STICKY_BAR_MOBILE_CART_PRICE_ZONE_CLASS =
  'flex h-full min-w-0 flex-1 flex-col justify-center gap-0.5 bg-white px-4';
export const CART_STICKY_BAR_MOBILE_CART_TOTAL_CLASS =
  'text-[18px] font-semibold leading-none text-brand-primary';

export const CART_STICKY_BAR_MOBILE_CART_SAVINGS_CLASS =
  'whitespace-nowrap text-sm text-gray-500';

export const CART_STICKY_BAR_MOBILE_CART_CTA_ZONE_CLASS =
  `flex h-full w-[42%] max-w-[200px] shrink-0 items-center justify-center px-2 text-center text-xs font-bold uppercase leading-tight tracking-wide ${PRIMARY_CTA_BTN_CORE_CLASS}`;
export const CART_STICKY_BAR_META_ZONE_CLASS =
  'flex h-full min-w-0 flex-[5] items-center bg-[#eef1f8] px-3 lg:w-1/2 lg:flex-none lg:shrink-0 lg:px-0';
export const CART_STICKY_BAR_META_ITEM_CLASS =
  'flex min-w-0 flex-1 items-center gap-2 text-brand-dark lg:pl-5 lg:pr-2';
export const CART_STICKY_BAR_META_LABEL_CLASS =
  'truncate text-xs font-medium lg:text-[16px]';
export const CART_STICKY_BAR_META_DIVIDER_CLASS = 'mx-2 h-9 w-px shrink-0 bg-gray-300/80';
export const CART_STICKY_BAR_VOUCHER_BTN_CLASS =
  'flex shrink-0 items-center gap-1.5 text-brand-dark transition-colors hover:text-brand-primary';
export const CART_STICKY_BAR_DESKTOP_VOUCHER_BTN_CLASS =
  'flex h-full min-w-0 flex-1 items-center gap-2 px-1 text-brand-dark transition-colors hover:text-brand-primary lg:pr-5';
export const CART_STICKY_BAR_VOUCHER_CODE_CLASS =
  'min-w-0 truncate text-xs font-semibold text-brand-primary lg:text-[18px]';
export const CART_STICKY_BAR_VOUCHER_PLACEHOLDER_CLASS =
  'text-xs font-medium text-gray-500 lg:text-[16px]';
export const CART_STICKY_BAR_PRICE_ZONE_CLASS =
  'flex h-full min-w-0 flex-[4] flex-col items-center justify-center gap-0.5 bg-white px-3 text-center lg:min-w-0 lg:flex-1 lg:px-0';
export const CART_STICKY_BAR_TOTAL_CLASS =
  'text-lg font-bold leading-none text-brand-primary lg:text-[24px]';
export const CART_STICKY_BAR_SUBLINE_CLASS =
  'flex min-w-0 flex-wrap items-center gap-x-2 gap-y-0 text-[10px] leading-tight text-gray-500 lg:text-xs';
export const CART_STICKY_BAR_SAVINGS_CLASS =
  'whitespace-nowrap text-gray-500';
export const CART_STICKY_BAR_CTA_ZONE_CLASS =
  `flex h-full w-[88px] shrink-0 items-center justify-center px-2 text-center text-xs font-bold uppercase leading-tight tracking-wide lg:w-[148px] lg:text-[16px] ${PRIMARY_CTA_BTN_CORE_CLASS}`;

/**
 * Ô số lượng dòng giỏ — Coolmate 93×32 · pill (mobile + desktop).
 */
export const CART_ITEM_QTY_STEPPER_SPEC = {
  w: 93,
  h: 32,
};

export const CART_ITEM_QTY_STEPPER_CLASS =
  'flex h-8 w-[93px] shrink-0 items-center rounded-full border border-gray-300';

export const CART_ITEM_QTY_STEPPER_BTN_CLASS =
  'flex h-full w-7 shrink-0 items-center justify-center text-sm text-gray-600 hover:text-brand-primary disabled:opacity-40';

export const CART_ITEM_QTY_STEPPER_VALUE_CLASS =
  'min-w-0 flex-1 text-center text-sm font-semibold leading-none text-brand-dark tabular-nums';

/** Panel chi tiết thanh toán — mobile full-bleed · cách bottom 60px */
export const CART_SUMMARY_SECTION_CLASS =
  'mt-4 mb-[60px] border-t border-gray-200 bg-white p-4 lg:mt-6 lg:rounded-xl lg:border lg:p-6';

/** Tiêu đề 「Chi tiết thanh toán」— 20px · mobile semibold · desktop bold */
export const CART_SUMMARY_TITLE_CLASS =
  'text-[20px] font-semibold text-brand-dark lg:font-bold';

export const CART_SUMMARY_ROWS_CLASS = 'mt-4 space-y-3 text-sm';

/** Line giữa cụm tạm tính/voucher và phí giao hàng */
export const CART_SUMMARY_SHIPPING_DIVIDER_CLASS =
  'border-t border-gray-200 pt-3';

/** Line trên thành tiền */
export const CART_SUMMARY_TOTAL_TOP_DIVIDER_CLASS =
  'border-t border-gray-200 pt-3';

/** Line dưới thành tiền */
export const CART_SUMMARY_TOTAL_BOTTOM_DIVIDER_CLASS =
  'mt-3 border-b border-gray-200';

export const CART_PAGE_MOBILE_SHELL_CLASS = 'bg-white lg:bg-brand-gray';

/** Gutter ngang trang giỏ — mobile 16px · desktop 60px (page khác mobile 20px) */
export const CART_PAGE_CONTAINER_CLASS = 'px-4 lg:px-[60px]';

export const CART_LIST_SECTION_CLASS =
  'bg-white lg:rounded-xl lg:border lg:border-gray-200 lg:p-6';

/** Header list giỏ — 「Tất cả sản phẩm」16px · 「Xóa tất cả」14px (mobile + desktop) */
export const CART_SELECT_ALL_LABEL_CLASS =
  'flex min-h-[44px] cursor-pointer items-center gap-2 text-base font-medium text-gray-600';

export const CART_DELETE_ALL_BTN_CLASS =
  'min-h-[44px] shrink-0 text-sm font-medium text-gray-600 hover:text-rose-500 disabled:cursor-not-allowed disabled:opacity-40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-primary/50';

export const CART_LIST_HEADER_ROW_CLASS =
  'flex items-center justify-between gap-3 border-b border-gray-200 px-0 pb-3 lg:px-0';

/**
 * Checkbox giỏ hàng — Coolmate hình 2: 20×20 · viền xanh lá + ô vuông bên trong.
 */
export const CART_CHECKBOX_BOX_CLASS =
  'pointer-events-none flex h-5 w-5 items-center justify-center rounded border-2 border-gray-300 bg-white transition-colors peer-checked:border-brand-primary peer-checked:[&>span]:opacity-100 peer-focus-visible:ring-2 peer-focus-visible:ring-brand-primary/50 peer-disabled:cursor-not-allowed';

export const CART_CHECKBOX_INNER_CLASS =
  'h-2.5 w-2.5 bg-brand-primary opacity-0 transition-opacity';
export const CART_PAGE_BOTTOM_PADDING_CLASS =
  'pb-[calc(58px+env(safe-area-inset-bottom,0px))] lg:pb-[calc(80px+env(safe-area-inset-bottom,0px))]';

/** Sticky checkout mobile — meta 44px + CTA 58px */
export const CART_CHECKOUT_MOBILE_BOTTOM_PADDING_CLASS =
  'pb-[calc(102px+env(safe-area-inset-bottom,0px))]';

export const CART_CHECKOUT_MOBILE_HEADER_HEIGHT_PX = 44;

export const CART_CHECKOUT_MOBILE_HEADER_CLASS =
  'flex h-[44px] items-center gap-2 border-b border-gray-200';

export const CART_CHECKOUT_MOBILE_HEADER_BTN_CLASS =
  'flex h-11 w-11 shrink-0 items-center justify-center text-brand-dark hover:text-brand-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-primary/50';

export const CART_CHECKOUT_MOBILE_HEADER_TITLE_CLASS =
  'flex-1 text-center text-[20px] font-semibold leading-tight text-brand-dark lg:font-bold';

export const CART_ORDER_DETAILS_SECTION_CLASS = 'mt-6 lg:mt-8';

/** Tiêu đề chi tiết đơn hàng checkout — mobile 20px semibold */
export const CART_ORDER_DETAILS_TITLE_CLASS =
  'text-[20px] font-semibold leading-tight text-brand-dark lg:text-xl lg:font-bold';

/**
 * Ảnh SP chi tiết đơn hàng checkout mobile — 80×112 (khác dòng giỏ 102×136).
 */
export const CART_ORDER_DETAILS_IMAGE_SPEC = {
  mobile: { w: 80, h: 112 },
  wrapperClass:
    'relative shrink-0 w-[80px] h-[112px] overflow-hidden rounded-lg bg-brand-light',
};

export const CART_ORDER_DETAILS_IMAGE_SIZES = '80px';

/** List chi tiết đơn hàng — padding 8px mobile */
export const CART_ORDER_DETAILS_LIST_CLASS =
  'mt-3 space-y-3 rounded-xl bg-brand-gray p-2';

/** Câu chính sách đổi trả checkout mobile — py 24px · px 16px · 14px */
export const CART_ORDER_DETAILS_RETURN_NOTICE_CLASS =
  'py-6 px-4 text-sm leading-relaxed text-gray-600';

export const CART_ORDER_DETAILS_RETURN_NOTICE_LINK_CLASS =
  'text-brand-primary underline';

export const CART_PAYMENT_SECTION_CLASS =
  'mt-6 border-t border-gray-200 pt-6 lg:mt-6 lg:rounded-xl lg:border lg:p-6 lg:pt-6';

export const CART_PAYMENT_TITLE_CLASS =
  'text-lg font-semibold text-brand-dark lg:text-xl lg:font-bold';

/** Tiêu đề trang giỏ — mobile semibold · desktop bold */
export const CART_PAGE_TITLE_CLASS =
  'text-[28px] font-semibold leading-tight text-brand-dark lg:text-[36px] lg:font-bold';

/** Wrapper form vận chuyển checkout mobile — cách top 28px */
export const CART_SHIPPING_SECTION_WRAPPER_CLASS = 'mt-[28px] lg:mt-0';

/** Tiêu đề form vận chuyển — mobile/desktop semibold (nhẹ hơn tiêu đề giỏ) */
export const CART_SHIPPING_SECTION_TITLE_CLASS =
  'text-[20px] font-semibold leading-tight text-brand-dark lg:text-[28px]';

/** Tiêu đề box địa chỉ checkout — mobile 14px · desktop giữ 28px */
export const CART_SHIPPING_ADDRESS_SECTION_TITLE_CLASS =
  'text-sm font-semibold leading-tight text-brand-dark lg:text-[28px]';

/** Tiêu đề cột giỏ desktop — 28px bold (căn hàng với vận chuyển, đậm hơn) */
export const CART_DESKTOP_CART_TITLE_CLASS =
  'text-[28px] font-semibold leading-tight text-brand-dark lg:font-bold';

/** Khoảng cách tiêu đề cột → card trắng desktop (đồng bộ giỏ + vận chuyển) */
export const CART_DESKTOP_COLUMN_SECTION_OFFSET_CLASS = 'mt-4 lg:mt-5';

/** Label ô nhập form vận chuyển — 14px (§VI-A cấp 2) */
export const CART_SHIPPING_FIELD_LABEL_CLASS =
  'text-sm font-medium text-brand-dark';

/** Checkbox đồng ý chính sách — text 14px mobile + desktop */
export const CART_SHIPPING_POLICY_LABEL_CLASS =
  'flex cursor-pointer items-center gap-2 text-sm leading-snug text-gray-600';

/**
 * Ô nhập form vận chuyển — mobile 44px · desktop 45px · pill (rounded-full).
 */
export const CART_SHIPPING_INPUT_SPEC = {
  mobile: { h: 44 },
  desktop: { h: 45 },
};

export const CART_SHIPPING_INPUT_CLASS =
  'w-full h-11 lg:h-[45px] rounded-full border border-gray-300 bg-white px-3 text-sm text-brand-dark outline-none focus:border-brand-primary focus:ring-2 focus:ring-brand-primary/30';

export const CART_SHIPPING_COMBO_INPUT_SHELL_CLASS =
  'flex h-11 lg:h-[45px] overflow-hidden rounded-full border border-gray-300 bg-white focus-within:border-brand-primary focus-within:ring-2 focus-within:ring-brand-primary/30';

export const CART_SHIPPING_SALUTATION_SELECT_CLASS =
  'h-full appearance-none border-0 bg-white py-0 pl-3 pr-8 text-sm font-medium text-brand-dark outline-none';

export const CART_SHIPPING_NAME_INPUT_INNER_CLASS =
  'h-full min-w-0 flex-1 border-0 bg-white px-3 text-sm text-brand-dark outline-none';

export const CART_SHIPPING_SALUTATION_TOGGLE_SHELL_CLASS =
  'flex h-11 lg:h-[45px] w-fit overflow-hidden rounded-full border border-gray-300';

export const CART_SHIPPING_SALUTATION_TOGGLE_BTN_CLASS =
  'h-full px-3 text-xs font-semibold uppercase lg:text-sm';

/** Tiêu đề block voucher giỏ — đồng bộ section form */
export const CART_VOUCHER_SECTION_TITLE_CLASS =
  'text-base font-bold text-brand-dark lg:text-lg';

/** Panel ví voucher checkout mobile — slide từ phải, full viewport */
export const CART_VOUCHER_WALLET_PANEL_CLASS =
  'fixed inset-0 z-[80] flex flex-col bg-white transition-transform duration-300 ease-out';

export const CART_VOUCHER_WALLET_HEADER_CLASS =
  'flex h-[44px] shrink-0 items-center gap-2 border-b border-gray-200 px-1';

export const CART_VOUCHER_WALLET_HEADER_TITLE_CLASS =
  'flex-1 text-center text-[18px] font-semibold leading-tight text-brand-dark';

export const CART_VOUCHER_WALLET_TAB_CLASS =
  'flex border-b border-gray-200';

export const CART_VOUCHER_WALLET_TAB_ACTIVE_CLASS =
  'flex-1 border-b-2 border-brand-primary py-3 text-center text-sm font-semibold text-brand-primary';

export const CART_VOUCHER_WALLET_NOTICE_BANNER_CLASS =
  'flex items-start gap-2 bg-rose-50 px-4 py-2.5 text-xs leading-snug text-rose-700';

export const CART_VOUCHER_WALLET_BODY_CLASS =
  'flex-1 overflow-y-auto px-4 pb-4';

export const CART_VOUCHER_WALLET_INPUT_ROW_CLASS =
  'mt-4 flex items-stretch gap-2';

export const CART_VOUCHER_WALLET_INPUT_CLASS =
  'h-11 min-w-0 flex-1 rounded-full border border-gray-300 bg-white px-4 text-sm text-brand-dark uppercase outline-none placeholder:normal-case placeholder:text-gray-400 focus:border-brand-primary focus:ring-2 focus:ring-brand-primary/30';

export const CART_VOUCHER_WALLET_APPLY_BTN_CLASS =
  `h-11 shrink-0 rounded-full px-5 text-xs font-bold uppercase tracking-wide ${PRIMARY_CTA_BTN_CORE_CLASS}`;

export const CART_VOUCHER_WALLET_LIST_TITLE_CLASS =
  'mt-6 text-base font-semibold text-brand-dark';

export const CART_VOUCHER_WALLET_FOOTER_CLASS =
  'shrink-0 border-t border-gray-200 bg-white px-4 pb-[calc(12px+env(safe-area-inset-bottom,0px))] pt-3';

export const CART_VOUCHER_WALLET_FOOTER_SAVINGS_CLASS =
  'mb-3 text-center text-sm text-brand-primary';

export const CART_VOUCHER_WALLET_CONTINUE_BTN_CLASS =
  `flex h-11 w-full items-center justify-center rounded-full text-sm font-bold uppercase tracking-wide ${PRIMARY_CTA_BTN_CORE_CLASS}`;

/** Sổ địa chỉ checkout — mobile page slide (reuse panel voucher) */
export const CART_ADDRESS_BOOK_PANEL_CLASS = CART_VOUCHER_WALLET_PANEL_CLASS;

export const CART_ADDRESS_BOOK_HEADER_CLASS = CART_VOUCHER_WALLET_HEADER_CLASS;

export const CART_ADDRESS_BOOK_HEADER_TITLE_CLASS = CART_VOUCHER_WALLET_HEADER_TITLE_CLASS;

export const CART_ADDRESS_BOOK_BODY_CLASS = CART_VOUCHER_WALLET_BODY_CLASS;

export const CART_ADDRESS_BOOK_FOOTER_CLASS = CART_VOUCHER_WALLET_FOOTER_CLASS;

export const CART_ADDRESS_BOOK_CONFIRM_BTN_CLASS = CART_VOUCHER_WALLET_CONTINUE_BTN_CLASS;

/** Box địa chỉ checkout — Shopee-like (pin · tên · SĐT · địa chỉ · chevron) */
export const CART_SHIPPING_ADDRESS_BOX_CLASS =
  'flex w-full items-start gap-3 rounded-xl border border-gray-200 bg-white p-4 text-left transition-colors hover:border-brand-primary/40 lg:p-5';

export const CART_SHIPPING_ADDRESS_BOX_PIN_CLASS =
  'mt-0.5 shrink-0 text-brand-primary';

export const CART_SHIPPING_ADDRESS_BOX_NAME_CLASS =
  'block break-words text-base font-semibold leading-snug text-brand-dark';

export const CART_SHIPPING_ADDRESS_BOX_LINE_CLASS =
  'mt-1 block break-words text-sm leading-relaxed text-gray-600';

export const CART_SHIPPING_ADDRESS_BOX_CONTENT_CLASS =
  'flex min-w-0 flex-1 flex-col';

export const CART_SHIPPING_ADDRESS_BOX_CHEVRON_CLASS =
  'mt-1 shrink-0 text-gray-400';

/** Sổ địa chỉ — section label (Shopee: nền xám "Địa chỉ") */
export const CART_ADDRESS_BOOK_SECTION_LABEL_CLASS =
  'bg-brand-gray px-4 py-2 text-xs font-medium text-gray-500';

/** Item sổ địa chỉ — không border card, full-width row */
export const CART_ADDRESS_BOOK_ROW_CLASS =
  'flex w-full items-start gap-3 border-b border-gray-100 bg-white px-4 py-4 text-left';

export const CART_ADDRESS_BOOK_DEFAULT_BADGE_CLASS =
  'mt-2 inline-flex rounded border border-brand-primary px-1.5 py-0.5 text-[10px] font-medium text-brand-primary';

export const CART_ADDRESS_BOOK_EDIT_BTN_CLASS =
  'shrink-0 text-sm text-brand-primary';

export const CART_ADDRESS_BOOK_ADD_BTN_CLASS =
  'flex h-11 w-full items-center justify-center gap-2 rounded-sm border border-brand-primary bg-white text-sm font-medium text-brand-primary transition-colors hover:bg-brand-light/50';

/** Card địa chỉ đang chọn — legacy alias */
export const CART_SHIPPING_ADDRESS_CARD_CLASS = CART_SHIPPING_ADDRESS_BOX_CLASS;

export const CART_SHIPPING_ADDRESS_CHANGE_BTN_CLASS = CART_ADDRESS_BOOK_EDIT_BTN_CLASS;

/** Desktop modal sổ địa chỉ */
export const CART_ADDRESS_BOOK_MODAL_OVERLAY_CLASS =
  'fixed inset-0 z-[75] flex items-end justify-center bg-black/40 p-0 sm:items-center sm:p-4';

export const CART_ADDRESS_BOOK_MODAL_SHELL_CLASS =
  'flex max-h-[min(90vh,640px)] w-full max-w-lg flex-col overflow-hidden rounded-t-2xl bg-white sm:rounded-2xl';

/**
 * Auth modal — Coolmate bottom sheet mobile (<1024) · centered dialog desktop (lg+).
 * Desktop render: 512×560px (§VI-B J spec).
 */
export const AUTH_MODAL_DESKTOP_SPEC = {
  w: 512,
  h: 560,
};

export const AUTH_MODAL_ROOT_CLASS =
  'auth-modal-root fixed inset-0 z-[80] flex items-end justify-center lg:items-center';

/** Overlay wrapper — dim + blur tách lớp (Coolmate checkout login) */
export const AUTH_MODAL_BACKDROP_CLASS = 'auth-modal-backdrop absolute inset-0 z-0';

export const AUTH_MODAL_BACKDROP_DIM_CLASS =
  'auth-modal-backdrop-dim pointer-events-none absolute inset-0';

export const AUTH_MODAL_BACKDROP_BLUR_CLASS =
  'auth-modal-backdrop-blur pointer-events-none absolute inset-0';

export const AUTH_MODAL_PANEL_CLASS =
  'auth-modal-panel relative z-[81] w-full min-w-0 overflow-hidden lg:h-[560px] lg:w-[512px] lg:shrink-0';

export const AUTH_MODAL_SHEET_CLASS =
  'auth-modal-sheet relative flex w-full min-w-0 flex-col max-h-[min(90vh,100dvh)] overflow-x-hidden overflow-y-auto overscroll-contain rounded-t-[20px] bg-white px-4 pt-5 pb-[max(20px,env(safe-area-inset-bottom))] shadow-[0_-8px_32px_rgba(0,0,0,0.12)] lg:h-full lg:max-h-none lg:overflow-hidden lg:rounded-2xl lg:px-6 lg:py-5 lg:shadow-2xl';

/** Vùng form — desktop scroll ẩn scrollbar khi signup dài; login vừa khít 560px */
export const AUTH_MODAL_BODY_CLASS =
  'auth-modal-body min-w-0 lg:flex-1 lg:min-h-0 lg:overflow-x-hidden lg:overflow-y-auto lg:overscroll-contain';

/** Promo header trong modal — compact desktop Coolmate */
export const AUTH_MODAL_PROMO_HEADER_CLASS =
  'mb-4 shrink-0 min-w-0 space-y-3 pr-9 lg:mb-3 lg:space-y-2.5';

export const AUTH_MODAL_FORM_CLASS = 'min-w-0 space-y-3 lg:space-y-2.5';

export const AUTH_MODAL_DIVIDER_CLASS = 'my-4 lg:my-2.5';

export const AUTH_MODAL_CLOSE_BTN_CLASS =
  'absolute right-3 top-3 z-10 flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-brand-dark text-white shadow-lg hover:opacity-90';

/**
 * Search modal — Coolmate overlay.
 * Top bar: full viewport width, h 80px, nền trắng, input + đóng.
 * Panel kết quả: min mobile 450px · min desktop 540px · max 600px (body scroll bên trong).
 */
export const SEARCH_MODAL_TOP_BAR_HEIGHT_PX = 80;

export const SEARCH_MODAL_PANEL_HEIGHT_SPEC = {
  mobile: { min: 450, max: 600 },
  desktop: { min: 540, max: 600 },
};

export const SEARCH_MODAL_PANEL_WIDTH_SPEC = {
  mobile: 370,
  desktop: 1024,
};

/** Ô input trên top bar — mobile 318×48 · desktop 384×48 */
export const SEARCH_MODAL_INPUT_SPEC = {
  mobile: { w: 318, h: 48 },
  desktop: { w: 384, h: 48 },
};

export const SEARCH_MODAL_DESKTOP_SPEC = {
  panelWidthPx: 1024,
  topBarHeightPx: 80,
  panelMinHeightPx: 540,
  panelMaxHeightPx: 600,
};

export const SEARCH_MODAL_ROOT_CLASS =
  'search-modal-root fixed inset-0 z-[75] flex flex-col overflow-hidden';

/** Backdrop phủ vùng dưới top bar — z dưới stack/panel để nhận click vùng tối */
export const SEARCH_MODAL_BACKDROP_CLASS =
  'search-modal-backdrop absolute inset-x-0 bottom-0 top-[80px] z-[75] bg-brand-dark/50';

/** Thanh search full-width — nền trắng, không viền (Coolmate) */
export const SEARCH_MODAL_TOP_BAR_CLASS =
  'search-modal-top-bar relative z-[77] flex h-[80px] w-full shrink-0 items-center bg-white px-4 will-change-[transform,opacity] lg:px-[60px]';

export const SEARCH_MODAL_TOP_BAR_INNER_CLASS =
  'mx-auto flex w-full max-w-[1024px] items-center justify-center gap-2 lg:gap-3';

export const SEARCH_MODAL_INPUT_WRAP_CLASS =
  'relative h-[48px] w-[318px] shrink-0 lg:w-[384px]';

export const SEARCH_MODAL_INPUT_CLASS =
  'h-full w-full rounded-full border border-gray-300 bg-white pl-11 pr-4 text-sm font-semibold text-brand-dark placeholder:font-normal placeholder:text-gray-400 focus:border-brand-primary focus:outline-none lg:text-base';

export const SEARCH_MODAL_CLOSE_BTN_CLASS =
  'inline-flex shrink-0 min-h-[44px] min-w-[44px] items-center justify-center text-brand-dark transition-colors hover:text-brand-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-primary/50';

/** Vùng căn panel — pointer-events-none để click overlay (hai bên / dưới) đóng modal */
export const SEARCH_MODAL_STACK_CLASS =
  'search-modal-stack pointer-events-none relative z-[76] flex shrink-0 flex-col items-center px-[10px] pt-[10px] lg:px-0';

/** Card trắng — min 450/540 · max 600 · co giãn theo nội dung */
export const SEARCH_MODAL_PANEL_CLASS =
  'search-modal-panel pointer-events-auto flex min-h-[450px] max-h-[600px] w-full shrink-0 flex-col overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-2xl will-change-[transform,opacity] lg:min-h-[540px] lg:w-[1024px] lg:max-w-none';

export const SEARCH_MODAL_BODY_CLASS =
  'flex min-h-0 flex-1 flex-col overflow-hidden px-4 py-5 lg:px-8 lg:py-7';

/** Khối cố định — từ khóa + divider + tiêu đề SP (không scroll) */
export const SEARCH_MODAL_STATIC_HEADER_CLASS = 'shrink-0';

/** Vùng danh sách SP / kết quả — overflow-y chỉ bật khi tràn (hook useOverflowScroll) */
export const SEARCH_MODAL_PRODUCTS_SCROLL_BASE_CLASS =
  'min-h-0 flex-1 overscroll-contain';

/** Vùng kết quả — chiều cao tối thiểu tránh nhảy layout khi đổi empty/loading/list */
export const SEARCH_MODAL_RESULTS_SECTION_CLASS = 'min-h-[120px]';

export const SEARCH_MODAL_SECTION_TITLE_CLASS =
  'text-sm font-bold text-brand-dark lg:text-[15px]';

export const SEARCH_MODAL_KEYWORD_CHIP_CLASS =
  'inline-flex shrink-0 items-center rounded-full border border-gray-300 bg-white px-3 py-1.5 text-xs font-medium text-brand-dark transition-colors hover:border-brand-primary hover:text-brand-primary lg:px-4 lg:py-2 lg:text-sm';

export const SEARCH_MODAL_KEYWORDS_ROW_CLASS =
  'mt-3 flex min-w-0 flex-nowrap gap-2 overflow-x-auto overscroll-x-contain [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden lg:gap-2.5';

export const SEARCH_MODAL_DIVIDER_CLASS = 'my-5 border-t border-gray-200 lg:my-7';

export const SEARCH_MODAL_RECENT_GRID_CLASS =
  'mt-3 grid grid-cols-2 gap-3 lg:grid-cols-4 lg:gap-5';

export const SEARCH_MODAL_RECENT_CARD_CLASS =
  'group flex min-w-0 flex-col';

export const SEARCH_MODAL_RECENT_IMAGE_CLASS =
  'relative aspect-[3/4] w-full overflow-hidden rounded-xl bg-brand-gray';

export const SEARCH_MODAL_RECENT_IMAGE_SIZES =
  '(max-width: 1023px) calc((100vw - 20px - 32px - 12px) / 2), calc((1024px - 64px - 60px) / 4)';

export const SEARCH_MODAL_RECENT_TITLE_CLASS =
  'mt-2 line-clamp-2 text-xs font-medium text-brand-dark group-hover:text-brand-primary lg:text-sm';

/** Kết quả tìm kiếm — grid card Coolmate (2 cột mobile · 4 desktop) */
export const SEARCH_MODAL_RESULT_GRID_CLASS =
  'mt-3 grid grid-cols-2 gap-3 lg:grid-cols-4 lg:gap-5';

export const SEARCH_MODAL_RESULT_CARD_CLASS =
  'group flex min-w-0 flex-col';

export const SEARCH_MODAL_RESULT_IMAGE_CLASS =
  'relative aspect-[3/4] w-full overflow-hidden rounded-xl bg-brand-gray';

export const SEARCH_MODAL_RESULT_IMAGE_SIZES =
  '(max-width: 1023px) calc((100vw - 20px - 32px - 12px) / 2), calc((1024px - 64px - 60px) / 4)';

export const SEARCH_MODAL_RESULT_NAME_CLASS =
  'mt-2 line-clamp-2 text-xs font-medium text-brand-dark group-hover:text-brand-primary lg:text-sm';

export const SEARCH_MODAL_RESULT_CODE_CLASS =
  'mt-0.5 truncate text-[10px] text-gray-400 lg:text-xs';

export const SEARCH_MODAL_RESULT_PRICE_CLASS =
  'mt-1 text-sm font-bold text-brand-dark whitespace-nowrap lg:text-base';

export const SEARCH_MODAL_RESULT_ORIGINAL_PRICE_CLASS =
  'ml-1.5 text-xs font-medium text-gray-400 line-through lg:text-sm';

export const SEARCH_MODAL_VIEW_ALL_BTN_CLASS =
  `mx-auto mt-5 min-h-[44px] w-full max-w-[280px] px-8 text-sm font-semibold lg:mt-6 ${PRIMARY_CTA_BTN_PILL_CLASS} ${PRIMARY_CTA_BTN_CORE_CLASS}`;

export const SEARCH_MODAL_EMPTY_RECENT_CLASS =
  'mt-3 text-sm text-gray-500';

export const CART_ADDRESS_BOOK_MODAL_HEADER_CLASS =
  'flex shrink-0 items-center justify-between border-b border-gray-200 px-4 py-3';

export const CART_ADDRESS_BOOK_MODAL_TITLE_CLASS =
  'text-lg font-semibold text-brand-dark';

export const CART_ADDRESS_BOOK_ITEM_CLASS =
  'w-full rounded-xl border p-4 text-left transition-[border-color,background-color]';

export const CART_ADDRESS_BOOK_ITEM_SELECTED_CLASS =
  'border-brand-primary bg-brand-light/60';

export const CART_ADDRESS_BOOK_ITEM_DEFAULT_CLASS =
  'border-gray-200 bg-white hover:border-brand-primary';

/**
 * Toast thêm giỏ thành công — Coolmate: top 10px · right 20px · 350×220 · slide từ phải.
 * Typography: tiêu đề 16px · tên 16px · biến thể 14px · giá 16px · giá gốc 14px
 * Ảnh 64×96 · CTA 184×37px · 14px · mt 24px
 */
export const CART_ADD_SUCCESS_TOAST_SPEC = {
  topPx: 10,
  rightPx: 20,
  widthPx: 350,
  heightPx: 220,
  image: { w: 64, h: 96 },
  cta: { w: 184, h: 37, fontPx: 14, marginTopPx: 24 },
};

export const CART_ADD_SUCCESS_TOAST_POSITION_CLASS =
  'fixed top-[10px] right-5 z-[110] pointer-events-none';
export const CART_ADD_SUCCESS_TOAST_SHELL_CLASS =
  'pointer-events-auto relative flex h-[220px] w-[350px] max-w-[calc(100vw-40px)] flex-col overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-xl';
export const CART_ADD_SUCCESS_TOAST_ENTER_CLASS = 'animate-slide-in-from-right';

export const CART_ADD_SUCCESS_TOAST_IMAGE_SPEC = {
  desktop: { w: 64, h: 96 },
  wrapperClass:
    'relative shrink-0 w-[64px] h-[96px] overflow-hidden rounded-md bg-brand-gray',
};
export const CART_ADD_SUCCESS_TOAST_IMAGE_SIZES = '64px';

export const CART_ADD_SUCCESS_TOAST_TITLE_CLASS =
  'text-base font-bold text-brand-dark line-clamp-1 min-w-0 pr-2';
export const CART_ADD_SUCCESS_TOAST_HEADER_CLASS =
  'flex shrink-0 items-start justify-between gap-2 border-b border-gray-200 px-3 pt-3 pb-3';
export const CART_ADD_SUCCESS_TOAST_BODY_CLASS =
  'flex min-h-0 flex-1 gap-2.5 px-3 pt-4';
export const CART_ADD_SUCCESS_TOAST_NAME_CLASS =
  'text-base font-bold text-brand-dark line-clamp-2 min-w-0 leading-snug';
export const CART_ADD_SUCCESS_TOAST_VARIANT_CLASS =
  'mt-0.5 text-sm text-gray-500 truncate';
export const CART_ADD_SUCCESS_TOAST_PRICE_CLASS =
  'text-base font-bold text-brand-dark whitespace-nowrap flex-shrink-0';
export const CART_ADD_SUCCESS_TOAST_ORIGINAL_PRICE_CLASS =
  'text-sm text-gray-400 line-through whitespace-nowrap flex-shrink-0';
export const CART_ADD_SUCCESS_TOAST_CTA_WRAP_CLASS =
  'mt-6 flex shrink-0 justify-center px-3 pb-3';
export const CART_ADD_SUCCESS_TOAST_CTA_CLASS =
  'flex h-[37px] w-[184px] items-center justify-center gap-1.5 rounded-full border border-brand-dark text-sm font-bold text-brand-dark uppercase tracking-wide hover:border-brand-primary hover:text-brand-primary transition-colors';

/** Tiêu đề slider → danh sách card — mobile/iPad 8px · desktop 20px */
export const PRODUCT_SLIDER_SECTION_GAP_CLASS = 'gap-[8px] lg:gap-[20px]';
export const PRODUCT_SLIDER_HEADER_TITLE_CLASS =
  'text-lg lg:text-[28px] font-semibold text-brand-dark uppercase leading-none';
export const PRODUCT_SLIDER_GAP_MOBILE_PX = 12;
export const PRODUCT_SLIDER_GAP_PX = 15;
/** Mobile grid 2 cột: 12px · iPad + desktop slider: 15px */
export const PRODUCT_SLIDER_GAP_CLASS = 'gap-[12px] md:gap-[15px]';

/** Slider desktop — 4 cột ngang (chỉ lg+), gap 15px → 3 khe × 15px / 4 cột */
export const PRODUCT_SLIDER_COL_CLASS =
  'flex-shrink-0 min-w-0 lg:basis-[calc(25%-11.25px)]';

/**
 * ProductCard ảnh — Coolmate aspect 4:5.
 * SE 161×202 · 12 Pro 169×211 · iPad Mini 230×288 · iPad Air 248×310 · Desktop 209×261
 */
export const PRODUCT_CARD_IMAGE_SPEC = {
  aspectClass: 'aspect-[4/5]',
  phone: { se: { w: 161, h: 202 }, pro: { w: 169, h: 211 } },
  ipad: { mini: { w: 230, h: 288 }, air: { w: 248, h: 310 } },
  desktop: { w: 209, h: 261 },
};

export const PRODUCT_CARD_IMAGE_HEIGHT_CLASS = PRODUCT_CARD_IMAGE_SPEC.aspectClass;

/** Phone grid 2 cột: gutter 20×2 + gap 12 */
const PRODUCT_CARD_PHONE_SIZES = `calc((100vw - ${PAGE_GUTTER_MOBILE_PX * 2 + PRODUCT_SLIDER_GAP_MOBILE_PX}px) / 2)`;

export const PRODUCT_CARD_IMAGE_SIZES =
  `(max-width: 767px) ${PRODUCT_CARD_PHONE_SIZES}, (max-width: 1023px) 248px, calc(min(100vw, 1440px) / 4 - 40px)`;

/** Phone (<768): grid 2 cột + XEM THÊM */
export const PRODUCT_SLIDER_PHONE_ONLY_CLASS = 'md:hidden';

/** Nút XEM THÊM — mobile + iPad layout (<lg): 131×37px Coolmate */
export const PRODUCT_SLIDER_VIEW_MORE_BUTTON_CLASS =
  'inline-flex h-[37px] w-[131px] shrink-0 items-center justify-center rounded-full border border-brand-dark text-sm font-semibold text-brand-dark';
export const PRODUCT_SLIDER_VIEW_MORE_LINK_CLASS =
  'hidden lg:inline text-sm text-brand-dark font-medium hover:underline underline-offset-4 transition-all';

/** iPad (768–1023): carousel 3 card — width clamp Coolmate 230→248 */
export const PRODUCT_SLIDER_IPAD_ONLY_CLASS = 'hidden md:block lg:hidden';

/** @type {string} Sync với `.gm-product-slider-ipad` trong globals.css */
export const PRODUCT_SLIDER_IPAD_SLIDE_WIDTH =
  'clamp(230px, calc(230px + (100vw - 768px) * 0.346), 248px)';

export const PRODUCT_SLIDER_IPAD_COL_CLASS =
  'flex-shrink-0 min-w-0 max-w-[248px] !w-[clamp(230px,calc(230px+(100vw-768px)*0.346),248px)]';

/** Class wrapper Swiper iPad — ép width slide (Swiper mặc định width:100%) */
export const PRODUCT_SLIDER_IPAD_SWIPER_CLASS = 'gm-product-slider-ipad';

/** Nav slider — căn giữa chiều cao ảnh 4:5 (288/2 · 310/2) */
export const PRODUCT_SLIDER_NAV_TOP_IPAD_CLASS =
  'top-[clamp(144px,calc(144px+(100vw-768px)*0.212),155px)]';
/** Nav dọc — desktop: giữa chiều cao vùng carousel (card + ảnh + meta) */
export const PRODUCT_SLIDER_NAV_TOP_DESKTOP_CLASS = 'top-1/2';

/** Nav trái/phải iPad — tâm nút tại mép carousel (nửa trong / nửa ngoài) */
export const PRODUCT_SLIDER_NAV_PREV_IPAD_CLASS = 'left-0 -translate-x-1/2';
export const PRODUCT_SLIDER_NAV_NEXT_IPAD_CLASS = 'right-0 translate-x-1/2';
/** Nav desktop — Coolmate: nút ngoài mép carousel, cách ảnh 10px */
export const PRODUCT_SLIDER_NAV_PREV_DESKTOP_CLASS = 'left-0 -translate-x-[calc(100%+10px)]';
export const PRODUCT_SLIDER_NAV_NEXT_DESKTOP_CLASS = 'right-0 translate-x-[calc(100%+10px)]';

/** Wrapper slider có nav — overflow visible để nút nửa ngoài mép không bị cắt */
export const PRODUCT_SLIDER_NAV_WRAP_CLASS = 'relative overflow-visible';

/**
 * @param {'ipad' | 'desktop'} variant
 */
export function getProductSliderNavClasses(variant) {
  const isIpad = variant === 'ipad';
  return {
    top: isIpad ? PRODUCT_SLIDER_NAV_TOP_IPAD_CLASS : PRODUCT_SLIDER_NAV_TOP_DESKTOP_CLASS,
    prev: isIpad ? PRODUCT_SLIDER_NAV_PREV_IPAD_CLASS : PRODUCT_SLIDER_NAV_PREV_DESKTOP_CLASS,
    next: isIpad ? PRODUCT_SLIDER_NAV_NEXT_IPAD_CLASS : PRODUCT_SLIDER_NAV_NEXT_DESKTOP_CLASS,
  };
}

/**
 * CategoryToggleMenu card — số đo Coolmate.
 * SE 134×185 · 12 Pro 140×194 · iPad Mini 242×336 · iPad Air 260×360 · Desktop 222×308
 * Aspect ảnh 140×194 · mobile layout scale clamp(375→820) · desktop lg cố định 222×308
 */
export const CATEGORY_CARD_IMAGE_SPEC = {
  ref: { w: 140, h: 194 },
  aspectClass: 'aspect-[140/194]',
  desktop: { w: 222, h: 308 },
  widthClampClass:
    'w-[clamp(134px,calc(140px+(100vw-390px)*0.279),260px)]',
};

/** Wrapper card — width scale phone/iPad · desktop 222px */
export const CATEGORY_CARD_SIZE_CLASS =
  `${CATEGORY_CARD_IMAGE_SPEC.widthClampClass} lg:w-[222px]`;

/** Khung ảnh — full width card, aspect mobile · fixed desktop */
export const CATEGORY_CARD_IMAGE_CLASS =
  'relative w-full aspect-[140/194] lg:aspect-auto lg:h-[308px]';

export const CATEGORY_CARD_IMAGE_SIZES =
  '(max-width: 767px) 140px, (max-width: 1023px) 260px, 222px';

/** Tên danh mục cấp 2 — mobile/iPad: cao 22px · desktop line-clamp 2 */
export const CATEGORY_CARD_LABEL_CLASS =
  'mt-3 h-[22px] lg:min-h-[44px] lg:h-auto w-full truncate lg:whitespace-normal lg:line-clamp-2 text-[14px] lg:text-[18px] uppercase font-medium text-center text-brand-dark leading-[22px] lg:leading-tight tracking-wide';

/**
 * CategoryToggleMenu — nút tab Hạt / Sữa (Coolmate).
 * Mobile layout (<1024): cao 36px · Desktop (lg+): cao 48px
 */
export const CATEGORY_TOGGLE_TAB_HEIGHT_CLASS = 'h-9 lg:h-12';
export const CATEGORY_TOGGLE_TAB_BUTTON_CLASS =
  `${CATEGORY_TOGGLE_TAB_HEIGHT_CLASS} px-4 lg:px-5 rounded-full text-xs lg:text-sm font-bold uppercase tracking-wide whitespace-nowrap`;

/** Tab đang chọn — đồng bộ PRIMARY_CTA_BTN (đà đậm #23160F) */
export const CATEGORY_TOGGLE_TAB_ACTIVE_CLASS =
  'bg-brand-accent-deep text-white';

/** Tab chưa chọn — trung tính, hover viền đà đậm */
export const CATEGORY_TOGGLE_TAB_INACTIVE_CLASS =
  'bg-brand-gray text-brand-dark border border-gray-200 hover:border-brand-accent-deep hover:text-brand-accent-deep';

/** Nền section phụ marketing (Coolmate) — danh mục con L1, khác brand-gray */
export const MARKETING_SURFACE_ALT_CLASS = 'bg-[#f2f2f2]';

/** CategoryToggleMenu trang chủ — mobile gap 24px đặt ở BigCategoryBanners pt-6 · desktop pb-12 */
export const CATEGORY_TOGGLE_MENU_SECTION_CLASS = 'bg-white pt-5 lg:pt-0 pb-0 lg:pb-12';

/**
 * CategoryToggleMenu danh mục cấp 1 (`isPage`).
 * Mobile+iPad: nền trắng + line xám full-width ở bottom · Desktop lg: nền #f2f2f2, không line.
 */
export const CATEGORY_L1_SUBCATEGORY_SECTION_CLASS =
  'bg-white pt-5 pb-6 border-b border-gray-200 lg:border-b-0 lg:bg-[#f2f2f2] lg:pt-8 lg:pb-12';

/**
 * BigCategoryBanners — 2 banner danh mục lớn (Coolmate).
 * Mobile/iPad: stack dọc (hình 2) · Desktop lg: grid 2 cột (hình 1).
 * Aspect mỗi card: 434×293 — scale full-width mobile, ~434px/card desktop.
 *
 * Coolmate: SE 335×227 · 12 Pro 350×237 · iPad Mini 728×492 · iPad Air 780×527 · Desktop 434×293
 */
export const BIG_CATEGORY_BANNERS_SECTION_CLASS = 'bg-white pt-6 pb-6 lg:pt-0 lg:pb-[60px]';
export const BIG_CATEGORY_BANNERS_INNER_GAP_CLASS = 'gap-5 lg:gap-[20px]';

/** Product slider — padding dọc section (mobile 40px · desktop 64px) */
export const HOME_PRODUCT_SLIDER_SECTION_CLASS = 'py-10 lg:py-16';

/** Product slider nền trắng — home (hạt) */
export const MARKETING_PRODUCT_SLIDER_SECTION_WHITE_CLASS =
  `${HOME_PRODUCT_SLIDER_SECTION_CLASS} bg-white`;

/** Product slider nền brand-gray — home (sữa) luân phiên với section trắng */
export const MARKETING_PRODUCT_SLIDER_SECTION_GRAY_CLASS =
  `${HOME_PRODUCT_SLIDER_SECTION_CLASS} bg-brand-gray`;

/**
 * Danh mục cấp 1 — slider Sản phẩm mới / Bán chạy (Coolmate).
 * Mobile+iPad: chỉ pt 24px · Desktop lg: py 64px.
 */
export const CATEGORY_L1_BADGE_PRODUCT_SLIDER_SECTION_CLASS =
  'bg-white pt-6 pb-0 lg:py-16';

/** L1 badge slider — khoảng cách toggle → danh sách SP: 24px (Coolmate) */
export const CATEGORY_L1_BADGE_SLIDER_SECTION_GAP_CLASS = 'gap-6';

/** Danh mục cấp 1 — toggle badge: mobile+iPad 36px · desktop 48px */
export const CATEGORY_BADGE_TOGGLE_GROUP_CLASS = 'flex flex-wrap items-center gap-2';
export const CATEGORY_BADGE_TOGGLE_BASE_CLASS =
  'inline-flex items-center justify-center gap-1.5 h-9 lg:h-12 shrink-0 whitespace-nowrap rounded-full px-4 text-sm lg:text-base font-semibold leading-none transition-colors';
/** Coolmate — toggle width (mobile+iPad · desktop lg+) */
export const CATEGORY_BADGE_TOGGLE_NEW_WIDTH_CLASS = 'w-[161px] lg:w-[191px]';
export const CATEGORY_BADGE_TOGGLE_HOT_WIDTH_CLASS = 'w-[135px] lg:w-[166px]';
export const CATEGORY_BADGE_TOGGLE_ACTIVE_CLASS =
  `${CATEGORY_BADGE_TOGGLE_BASE_CLASS} bg-brand-dark text-white border border-brand-dark`;
export const CATEGORY_BADGE_TOGGLE_INACTIVE_CLASS =
  `${CATEGORY_BADGE_TOGGLE_BASE_CLASS} bg-white text-brand-dark border border-brand-dark hover:border-brand-primary hover:text-brand-primary`;

export const BIG_CATEGORY_BANNER_ASPECT_CLASS = 'aspect-[434/293]';

export const BIG_CATEGORY_BANNER_IMAGE_SIZES =
  `(max-width: 1023px) calc(100vw - ${PAGE_GUTTER_MOBILE_PX * 2}px), calc((min(100vw, 1440px) - 80px) / 2)`;

/** Overlay BigCategoryBanners — mobile: title→button 20px · button→bottom 24px · desktop: 50px */
export const BANNER_CTA_OVERLAY_GAP_CLASS = 'gap-5 lg:gap-[50px]';
export const BANNER_CTA_CARD_OVERLAY_PADDING_CLASS = 'px-4 pt-4 pb-6 lg:px-8 lg:pt-8 lg:pb-[50px]';
export const BANNER_CTA_STRIP_BOTTOM_CLASS = 'bottom-6 lg:bottom-8';

/** Nút Mua ngay — mobile/iPad: 128×37px · desktop: 175×50px */
export const BANNER_CTA_BUTTON_SIZE_CLASS =
  'inline-flex h-[37px] w-[128px] shrink-0 items-center justify-center lg:h-[50px] lg:w-[175px]';

/** Typography overlay BigCategoryBanners — desktop: tiêu đề 44px · nút 14px */
export const BANNER_CTA_TITLE_CLASS =
  'text-white font-bold lg:font-extrabold uppercase leading-tight text-[21px] lg:text-[44px] tracking-wide drop-shadow-md';
export const BANNER_CTA_BUTTON_TEXT_CLASS = 'text-sm font-bold';

/**
 * Hero slider (home / hat / sua) — khớp số đo Coolmate.
 * Mobile layout (<1024): aspect 390×570, scale full-width (ảnh API mobile).
 * Desktop (lg+): gốc 3840×1576, scale theo viewport.
 *
 * Coolmate tham chiếu: SE 375×548 · 12 Pro 390×570 · iPad Mini 768×1121 · iPad Air 820×1197
 */
export const HOME_HERO_IMAGE_SPEC = {
  mobile: { w: 390, h: 570 },
  desktop: { w: 3840, h: 1576 },
  aspectClass: 'aspect-[390/570] lg:aspect-[3840/1576]',
  /** Chiều cao mobile = viewportWidth × 570/390 */
  mobileHeightAt375: 548,
  mobileHeightAt390: 570,
  mobileHeightAt768: 1121,
  mobileHeightAt820: 1197,
  desktopHeightAt1440: 592,
  desktopHeightAt1920: 788,
};

/** sizes hero full-bleed */
export const HOME_HERO_IMAGE_SIZES = '(max-width: 1023px) 100vw, 100vw';

/**
 * Banner giữa trang home (CategoryHeroBanner) — Coolmate Pickleball-style strip.
 * Ngoại lệ layout: `md:` (768+) — iPad dùng ảnh desktop strip (§VI-B không áp dụng strip này).
 *
 * Kích thước render (full-width, aspect-ratio scale theo width):
 * | Viewport       | Banner (w×h)  |
 * |----------------|---------------|
 * | iPhone SE 375  | 375 × 400     |
 * | iPhone 12 390  | 390 × 416     |
 * | iPad Mini 820  | 820 × 256     |
 * | iPad Air 820   | 820 × 256     |
 * | Desktop 1024   | ~1009 × 315   |
 *
 * File gốc CMS: desktop 3840×1200 · mobile 585×624.
 */
export const CATEGORY_HERO_IMAGE_SPEC = {
  mobile: { w: 585, h: 624 },
  desktop: { w: 3840, h: 1200 },
  /** Tham chiếu strip iPad/desktop render */
  strip: { w: 820, h: 256 },
  aspectClass: 'aspect-[585/624] md:aspect-[3840/1200]',
  /** @type {'md' | 'lg'} */
  desktopImageFrom: 'md',
};

export const CATEGORY_HERO_IMAGE_SIZES = '(max-width: 767px) 100vw, 100vw';

/** CategoryHeroBanner overlay — strip md+: bottom/gap 60px · tiêu đề 36px→65px · nút 175×50 */
export const CATEGORY_HERO_CTA_BOTTOM_CLASS = 'bottom-6 md:bottom-[60px]';
export const CATEGORY_HERO_CTA_GAP_CLASS = 'gap-5 md:gap-[60px]';
export const CATEGORY_HERO_CTA_TITLE_CLASS =
  'text-white font-semibold md:font-bold uppercase leading-tight drop-shadow-lg text-[28px] md:text-[36px] lg:text-[65px]';
export const CATEGORY_HERO_CTA_BUTTON_SIZE_CLASS =
  'inline-flex h-[37px] w-[128px] shrink-0 items-center justify-center md:h-[50px] md:w-[175px]';
export const CATEGORY_HERO_CTA_BUTTON_TEXT_CLASS = 'text-xs md:text-sm font-bold';

/** Hero slider nav — dùng chung HeroNavStatic + HeroSlider (tránh hydration mismatch) */
export const HERO_NAV_BTN_BASE_CLASS =
  'absolute top-1/2 -translate-y-1/2 z-20 flex items-center justify-center w-9 h-9 lg:w-12 lg:h-12 rounded-full bg-white/20 backdrop-blur-sm text-white border-0 p-0';
export const HERO_NAV_BTN_STATIC_CLASS = 'lg:opacity-0';
export const HERO_NAV_BTN_INTERACTIVE_CLASS =
  'lg:opacity-0 lg:group-hover/slider:opacity-100 hover:bg-white/40 transition-[opacity,background-color] duration-200';
export const HERO_NAV_BTN_PREV_POSITION_CLASS = 'left-3 lg:left-5';
export const HERO_NAV_BTN_NEXT_POSITION_CLASS = 'right-3 lg:right-5';

/**
 * Hero slider (home_hero / hat_hero / sua_hero).
 * @param {'home_hero' | 'hat_hero' | 'sua_hero'} [_placement]
 */
export function getHeroImageSpec(_placement = 'home_hero') {
  return HOME_HERO_IMAGE_SPEC;
}

/** @deprecated Import từ @/lib/shared/pageLayout */
export { PAGE_PADDING_X_CLASS, PAGE_GUTTER_MOBILE_PX } from '@/lib/shared/pageLayout';

/**
 * PDP gallery — ảnh chính 2:3 (Coolmate §VI-B J).
 * | SE 375 | 375 × 562 (full bleed ngang) |
 * | 12 Pro 390 | 390 × 585 (full bleed) |
 * | iPad Mini 768 | 720 × 1078 (gutter 24px/side) |
 * | iPad Air 820 | 772 × 1156 |
 * | Desktop 1024 | 403 × 604 (anchor) |
 * | Desktop wide 1535 | 537 × 805 (anchor) |
 *
 * Desktop: ảnh w-full trong cột grid 50%, max 537px (anchor wide).
 * Margin/padding fluid 1024→1535 — không breakpoint md đổi layout.
 *
 * Ngoại lệ §VI-B J.5: `md:` chỉ cho gutter iPad (phone full bleed · iPad inset).
 */
export const PDP_MAIN_IMAGE_SPEC = {
  aspectClass: 'aspect-[2/3]',
  phone: { w: 375, h: 562 },
  ipadGutterPx: 24,
  desktopNarrow: { w: 403, h: 604 },
  desktopWide: { w: 537, h: 805 },
};

export const PDP_MAIN_IMAGE_ASPECT_CLASS = PDP_MAIN_IMAGE_SPEC.aspectClass;

/** Phone: tràn viền ngang (100vw) · iPad (md+): calc(100vw - 48px), căn giữa viewport */
export const PDP_MAIN_IMAGE_MOBILE_BLEED_CLASS =
  'relative left-1/2 w-screen max-w-none -translate-x-1/2 md:w-[calc(100vw-48px)] md:max-w-[calc(100vw-48px)]';

export const PDP_MAIN_IMAGE_DESKTOP_NARROW_WIDTH_PX = PDP_MAIN_IMAGE_SPEC.desktopNarrow.w;
export const PDP_MAIN_IMAGE_DESKTOP_NARROW_HEIGHT_PX = PDP_MAIN_IMAGE_SPEC.desktopNarrow.h;
export const PDP_MAIN_IMAGE_DESKTOP_WIDE_WIDTH_PX = PDP_MAIN_IMAGE_SPEC.desktopWide.w;
export const PDP_MAIN_IMAGE_DESKTOP_WIDE_HEIGHT_PX = PDP_MAIN_IMAGE_SPEC.desktopWide.h;

/** Intrinsic zoom modal / FLIP — desktop rộng (cap) */
export const PDP_MAIN_IMAGE_WIDTH_PX = PDP_MAIN_IMAGE_DESKTOP_WIDE_WIDTH_PX;
export const PDP_MAIN_IMAGE_HEIGHT_PX = PDP_MAIN_IMAGE_DESKTOP_WIDE_HEIGHT_PX;

/** Ảnh chính PDP — @container để voucher strip scale theo width ảnh */
export const PDP_MAIN_IMAGE_CONTAINER_CLASS =
  '@container relative overflow-hidden bg-brand-light';

export const PDP_MAIN_IMAGE_ROUNDED_CLASS = 'rounded-none md:rounded-xl lg:rounded-2xl';

/**
 * Desktop width fluid 403→537 (anchor 1024–1535). Literal đầy đủ cho Tailwind JIT.
 * @see PDP_MAIN_IMAGE_SPEC desktopNarrow / desktopWide
 */
/** Desktop: fill cột grid, cap 537px (anchor wide Coolmate) */
export const PDP_MAIN_IMAGE_DESKTOP_FLUID_WIDTH_CLASS = 'lg:w-full lg:max-w-[537px]';

export const PDP_MAIN_IMAGE_CLASS = [
  PDP_MAIN_IMAGE_ASPECT_CLASS,
  'shrink-0 w-full',
  PDP_MAIN_IMAGE_MOBILE_BLEED_CLASS,
  'lg:left-auto lg:translate-x-0 lg:mx-0',
  PDP_MAIN_IMAGE_DESKTOP_FLUID_WIDTH_CLASS,
].join(' ');

/** Khớp layout grid 2 cột desktop — next/image chọn file đúng */
export const PDP_MAIN_IMAGE_SIZES =
  '(max-width: 767px) 100vw, (max-width: 1023px) calc(100vw - 48px), (min-width: 1024px) min(537px, calc((100vw - 96px - 44px) / 2 - 48px))';

/** Chiều cao list thumb desktop ≈ 2/5 ảnh chính (Coolmate) */
export const PDP_THUMB_DESKTOP_LIST_MAX_HEIGHT_RATIO = 2 / 5;
export const PDP_THUMB_LIST_MAX_HEIGHT_NARROW_PX = Math.round(
  PDP_MAIN_IMAGE_DESKTOP_NARROW_HEIGHT_PX * PDP_THUMB_DESKTOP_LIST_MAX_HEIGHT_RATIO,
);
export const PDP_THUMB_LIST_MAX_HEIGHT_WIDE_PX = Math.round(
  PDP_MAIN_IMAGE_DESKTOP_WIDE_HEIGHT_PX * PDP_THUMB_DESKTOP_LIST_MAX_HEIGHT_RATIO,
);
/** Thumb list — max-h 40% ảnh chính (đồng bộ JS ProductGallery) */
export const PDP_THUMB_COLUMN_MAX_H_CLASS = 'lg:overflow-y-auto lg:min-h-0 lg:shrink-0';
export const PDP_THUMB_DESKTOP_COLUMN_WRAPPER_CLASS =
  'hidden lg:flex flex-col items-center shrink-0 self-start lg:min-h-0 lg:overflow-hidden';
export const PDP_GALLERY_INNER_ROW_CLASS = 'lg:items-start';
export const PDP_THUMB_DESKTOP_SCROLL_LIST_CLASS =
  'flex flex-col gap-1.5 overflow-y-auto scrollbar-none w-full';
export const PDP_THUMB_SCROLL_DOWN_BTN_CLASS =
  'mt-1.5 w-10 min-h-[44px] flex items-center justify-center text-brand-dark hover:text-brand-primary transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-primary/50 rounded-md';
/** Mobile overlay — cột full-height ảnh; list scroll tối đa 2/3, nút xuống phía dưới */
export const PDP_THUMB_MOBILE_COLUMN_WRAPPER_CLASS =
  'lg:hidden absolute left-2 top-2 bottom-2 z-10 w-10 flex flex-col items-center pointer-events-auto';
export const PDP_THUMB_MOBILE_SCROLL_LIST_CLASS =
  'flex flex-col gap-1.5 overflow-y-auto scrollbar-none w-full min-h-0 max-h-[66.666%] shrink-0';
export const PDP_THUMB_MOBILE_SCROLL_DOWN_BTN_CLASS =
  'mt-1 w-10 min-h-[44px] flex items-center justify-center text-white/90 hover:text-white transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/50 rounded-md drop-shadow-sm';

/**
 * PDP gallery thumbnail list — Coolmate reference (§VI-B J).
 * | Viewport | Render (w×h) |
 * | SE 375 | 40 × 40 |
 * | 12 Pro 390 | 40 × 40 |
 * | iPad Mini 768 | 40 × 40 |
 * | iPad Air 820 | 40 × 40 |
 * | Desktop 1024 | 40 × 40 |
 * | Desktop wide 1535 | 40 × 40 |
 */
export const PDP_THUMB_IMAGE_SPEC = {
  mobile: { w: 40, h: 40 },
  desktop: { w: 40, h: 40 },
  aspectClass: 'aspect-square',
  widthClass: 'w-10 h-10',
};

export const PDP_THUMB_SIZE_PX = 40;
/** @deprecated Dùng PDP_THUMB_SIZE_PX */
export const PDP_THUMB_DESKTOP_SIZE_PX = PDP_THUMB_SIZE_PX;
export const PDP_THUMB_DESKTOP_COLUMN_CLASS = 'w-10';
export const PDP_THUMB_DESKTOP_ITEM_CLASS =
  `${PDP_THUMB_IMAGE_SPEC.widthClass} ${PDP_THUMB_IMAGE_SPEC.aspectClass} shrink-0`;
export const PDP_THUMB_MOBILE_ITEM_CLASS = PDP_THUMB_DESKTOP_ITEM_CLASS;
export const PDP_THUMB_MOBILE_COLUMN_CLASS = 'w-10';
export const PDP_THUMB_SIZES = `${PDP_THUMB_SIZE_PX}px`;
/** @deprecated Dùng PDP_THUMB_SIZES */
export const PDP_THUMB_DESKTOP_SIZES = PDP_THUMB_SIZES;

/** Khoảng cách thumbnail → ảnh lớn desktop 8px (khớp ProductGallery) */
export const PDP_GALLERY_THUMB_GAP_PX = 8;
export const PDP_GALLERY_THUMB_GAP_CLASS = 'lg:gap-2';
/** Breadcrumb căn mép trái ảnh lớn — offset thumbnail 40px + gap 8px */
export const PDP_BREADCRUMB_ALIGN_MAIN_IMAGE_CLASS = 'lg:pl-12';

/** PDP breadcrumb — 14px mọi viewport (Coolmate) */
export const PDP_BREADCRUMB_CLASS = 'text-sm text-gray-500';
export const PDP_BREADCRUMB_ICON_CLASS = 'w-4 h-4';

/**
 * PDP tên sản phẩm (h1) — Coolmate reference (§VI-B B).
 * | SE 375 | 18px |
 * | 12 Pro 390 | 18px |
 * | iPad Mini 768 | 18px |
 * | iPad Air 820 | 18px |
 * | Desktop 1024 | 28px |
 * | Desktop wide 1535 | 28px |
 */
export const PDP_PRODUCT_TITLE_CLASS =
  'text-lg lg:text-[28px] font-bold text-brand-dark leading-tight';
export const PDP_PRODUCT_TITLE_SKELETON_CLASS = 'h-[18px] lg:h-7';

/** PDP sao đánh giá — 20×20px (Coolmate PDP) */
export const PDP_RATING_STAR_SIZE_CLASS = 'w-5 h-5 shrink-0';

/** PDP cụm đánh giá + chia sẻ — cách tên SP 20px */
export const PDP_RATING_ROW_CLASS =
  'flex items-center gap-3 flex-wrap mt-5';

/** PDP đường kẻ dưới đánh giá — không margin-bottom (sát khối giá) */
export const PDP_RATING_DIVIDER_CLASS =
  'mt-[3px] border-0 border-t border-gray-200 w-full';

/**
 * PDP mã giảm giá — ticket tag Coolmate (hình răng cưa 2 bên).
 * Nền đào nhạt · chữ cam — không dùng brand-primary (tránh nhầm CTA).
 */
export const PDP_VOUCHER_TICKET_FILL = '#fff4eb';
export const PDP_VOUCHER_TICKET_TEXT_CLASS =
  'text-[13px] lg:text-sm font-semibold text-[#e85c0e] leading-none';
export const PDP_VOUCHER_SECTION_ROW_CLASS =
  'flex items-center flex-wrap gap-3 min-w-0';
export const PDP_VOUCHER_SECTION_LABEL_CLASS =
  'text-base font-medium text-brand-dark shrink-0 whitespace-nowrap';

/**
 * PDP giá — mobile layout (<lg): sale 18px · gốc 12px · % 10px
 * Desktop (lg+): sale 28px · gốc 16px · % sm (giữ hiện tại)
 */
export const PDP_PRICE_SALE_CLASS =
  'text-lg lg:text-[28px] font-bold text-brand-dark leading-none';
export const PDP_PRICE_ORIGINAL_CLASS =
  'text-xs lg:text-base text-gray-400 line-through leading-none font-bold';

/**
 * Pill % giảm — cam đậm (`brand-sale` #EA580C). Nguồn sự thật cho card / PDP / search / sticky.
 */
export const PRODUCT_DISCOUNT_PCT_BASE_CLASS =
  'inline-flex items-center justify-center font-bold text-white bg-brand-sale leading-none whitespace-nowrap';

export const PRODUCT_CARD_DISCOUNT_PCT_CLASS =
  'inline-flex items-center justify-center h-[19px] lg:h-auto text-[10px] lg:text-base font-bold text-white bg-brand-sale px-1.5 lg:px-2 py-0 lg:py-0.5 rounded-full leading-none whitespace-nowrap';

export const PRODUCT_CARD_DISCOUNT_PCT_COMPACT_CLASS =
  'text-[9px] font-bold text-white bg-brand-sale px-1 py-px rounded leading-none whitespace-nowrap';

export const PDP_PRICE_DISCOUNT_PCT_CLASS =
  'inline-flex items-center justify-center text-[10px] font-bold text-white bg-brand-sale px-2 py-0.5 rounded-full leading-none whitespace-nowrap lg:h-[28px] lg:py-0 lg:px-2.5 lg:text-sm';

export const PDP_STICKY_BAR_DISCOUNT_PCT_CLASS =
  'inline-flex items-center justify-center text-[11px] font-bold text-white bg-brand-sale px-1.5 py-0.5 rounded-full leading-none whitespace-nowrap';

/**
 * Badge góc ảnh ProductCard — §VI-A.E (không trùng CTA / % giảm).
 * | hot (bán chạy) | brand-primary #6B4E3D — đà/đất đậm hơn accent-dark |
 */
export const PRODUCT_BADGE_HOT_BG_CLASS = 'bg-brand-primary';
export const PRODUCT_BADGE_NEW_BG_CLASS = 'bg-blue-700';
export const PRODUCT_BADGE_SALE_BG_CLASS = 'bg-brand-sale';
export const PRODUCT_BADGE_DEFAULT_BG_CLASS = 'bg-brand-accent';

/** @deprecated Dùng PRODUCT_CARD_DISCOUNT_PCT_CLASS */
export const PDP_DISCOUNT_PCT_LEGACY_CLASS = PDP_PRICE_DISCOUNT_PCT_CLASS;

export const PDP_VARIANT_OPTION_BTN_SIZE_CLASS = 'min-w-[52px] h-9 lg:h-[44px] px-3 lg:px-4';
export const PDP_VARIANT_OPTION_BTN_RADIUS_CLASS = 'rounded-[12px]';

/** PDP biến thể — tiêu đề nhóm + chữ nút option: 16px mọi viewport */
export const PDP_VARIANT_LABEL_CLASS = 'text-base font-medium text-brand-dark';
export const PDP_VARIANT_OPTION_BTN_TEXT_CLASS = 'text-base font-semibold';

/**
 * Pill biến thể ProductCard + PDP — đà đậm đồng bộ (accent-deep #23160F).
 */
export const PDP_VARIANT_OPTION_SELECTED_RING_CLASS = 'shadow-[inset_0_0_0_2px_#fff]';
export const PDP_VARIANT_OPTION_SELECTED_CLASS =
  'bg-brand-accent-deep border-brand-accent-deep text-white';

export const PDP_VARIANT_OPTION_UNSELECTED_RING_CLASS =
  'shadow-[inset_0_0_0_2px_#fff,inset_0_0_0_3px_rgba(107,78,61,0.22)]';
export const PDP_VARIANT_OPTION_UNSELECTED_CLASS =
  'bg-brand-accent-soft border-brand-primary text-brand-dark hover:border-brand-accent-deep hover:bg-brand-accent/20';

/** Alias — ProductCard swatch (ProductSlider, PLP grid) dùng chung token PDP */
export const VARIANT_OPTION_SELECTED_RING_CLASS = PDP_VARIANT_OPTION_SELECTED_RING_CLASS;
export const VARIANT_OPTION_SELECTED_CLASS = PDP_VARIANT_OPTION_SELECTED_CLASS;
export const VARIANT_OPTION_UNSELECTED_RING_CLASS = PDP_VARIANT_OPTION_UNSELECTED_RING_CLASS;
export const VARIANT_OPTION_UNSELECTED_CLASS = PDP_VARIANT_OPTION_UNSELECTED_CLASS;

/**
 * PDP CTA — layout Coolmate + màu brand GreenMate (đồng bộ nút biến thể đã chọn).
 * | Shell thêm giỏ | brand-accent-deep #23160F |
 * | Pill +/-       | brand-accent-muted #A08060 |
 */
export const PDP_ADD_TO_CART_BAR_ROW_CLASS =
  'flex items-center w-full h-[52px] rounded-full bg-brand-accent-deep p-1 min-w-0';
export const PDP_ADD_TO_CART_QTY_ZONE_CLASS =
  'flex items-center h-full shrink-0 rounded-full bg-brand-accent-muted text-white px-0.5';
export const PDP_ADD_TO_CART_BTN_CLASS =
  'flex-1 h-full min-w-0 flex items-center justify-center gap-2 bg-transparent text-white font-bold text-sm tracking-wide hover:opacity-90 active:opacity-80 transition-opacity disabled:opacity-50';
export const PDP_ADD_TO_CART_QTY_BTN_CLASS =
  'w-9 h-9 flex items-center justify-center disabled:opacity-40';

/** PDP anchor thanh CTA inline — mobile + desktop; desktop cách biến thể 40px */
export const PDP_ADD_TO_CART_BAR_WRAP_CLASS = 'lg:mt-6';

/** PDP thanh CTA cố định mobile/iPad — chỉ khi chưa cuộn tới anchor inline */
export const PDP_MOBILE_FIXED_BAR_CLASS =
  'lg:hidden fixed bottom-0 left-0 right-0 z-40 bg-white border-t border-gray-200 px-4 pt-2 transition-[transform,opacity] duration-200 ease-out will-change-transform';
export const PDP_MOBILE_FIXED_BAR_HIDDEN_CLASS =
  'translate-y-full opacity-0 pointer-events-none';
export const PDP_MOBILE_FIXED_BAR_VARIANT_CLASS =
  'text-xs text-gray-500 text-center mb-2 truncate min-w-0';
/** Chừa chỗ khi thanh CTA mobile đang bám bottom */
export const PDP_MOBILE_FIXED_BAR_SPACER_CLASS = 'lg:hidden h-[88px] shrink-0';

/**
 * PDP voucher strip — Coolmate (§VI-B J). Rộng bằng ảnh lớn, ~10.8% chiều rộng ảnh.
 * | SE 375 | 41px |
 * | 12 Pro 390 | 43px |
 * | iPad Mini 768 | 78px |
 * | iPad Air 820 | 84px |
 * | Desktop 1024 | 44px |
 * | Desktop wide 1535 | 59px |
 *
 * Ngoại lệ §VI-B J.5: `md:` scale theo calc(100vw - 48px) khớp ảnh iPad.
 */
export const PDP_VOUCHER_STRIP_SPEC = {
  phone: { h: 41, imageW: 375 },
  ipad: { h: 78, imageW: 720 },
  desktopNarrow: { h: 44 },
  desktopWide: { h: 59 },
};

/**
 * PDP voucher strip height.
 * Mobile/tablet: calc theo width viewport (chỉ max-lg — tránh desktop kế thừa 100vw*41/375 ≈ 161px).
 * Desktop lg+: 59px cố định (Coolmate Chrome) — class đơn giản để Tailwind JIT luôn emit.
 */
/**
 * PDP voucher strip height — desktop: ~10.9% chiều rộng ảnh (@container trên ảnh chính).
 */
export const PDP_VOUCHER_STRIP_HEIGHT_CLASS =
  'max-md:h-[calc(100vw*41/375)] md:max-lg:h-[calc((100vw-48px)*78/720)] lg:h-[calc(100cqw*0.109)] lg:min-h-[36px] lg:max-h-[59px]';

/** Pill trắng — min-h + padding dọc để chữ desc căn giữa (không fixed h ép lệch) */
export const PDP_VOUCHER_PILL_HEIGHT_CLASS =
  'max-md:min-h-[calc(100vw*41/375*0.65)] md:max-lg:min-h-[calc((100vw-48px)*78/720*0.65)] lg:min-h-[calc(100cqw*0.07)] lg:max-h-11';

/** Nút prev/next gallery — gap tới nhãn voucher (stack layout trong ProductGallery) */
export const PDP_GALLERY_NAV_GAP_FROM_VOUCHER_PX = 20;
export const PDP_GALLERY_NAV_VOUCHER_STACK_GAP_CLASS = 'gap-5';
export const PDP_GALLERY_NAV_BTN_SIZE_PX = 40;
export const PDP_GALLERY_NAV_BTN_CLASS =
  'w-10 h-10 min-w-[40px] min-h-[40px] rounded-full bg-white/90 shadow-md flex items-center justify-center text-brand-dark hover:bg-white transition-colors';
export const PDP_GALLERY_NAV_BTN_ICON_CLASS = 'w-5 h-5';
export const PDP_GALLERY_NAV_ROW_CLASS = 'flex gap-2 mr-3 pointer-events-auto';

/** @deprecated Dùng PDP_GALLERY_NAV_VOUCHER_STACK_GAP_CLASS — stack nav + voucher */
export const PDP_VOUCHER_STRIP_NAV_BOTTOM_CLASS = PDP_GALLERY_NAV_VOUCHER_STACK_GAP_CLASS;

/**
 * PDP voucher strip typography — Coolmate.
 * Phone: mã 16px · desc 14px
 * iPad (md–1023): mã 24px · desc 22px — §VI-B J.5
 * Desktop (lg+): mã 22px · desc 20px
 */
export const PDP_VOUCHER_STRIP_HINT_CLASS =
  'text-xs md:text-base lg:text-[clamp(9px,calc(100cqw*0.028),14px)] leading-none';
export const PDP_VOUCHER_STRIP_CODE_CLASS =
  'text-base md:text-2xl lg:text-[clamp(11px,calc(100cqw*0.042),22px)] leading-none';
export const PDP_VOUCHER_STRIP_PILL_TEXT_CLASS =
  'text-sm md:text-[22px] lg:text-[clamp(10px,calc(100cqw*0.038),20px)] leading-[1.1]';
export const PDP_VOUCHER_STRIP_CONTENT_CLASS =
  'px-2 gap-1 md:px-4 md:gap-3 lg:px-2 lg:gap-1.5 min-w-0';

/**
 * PDP — margin/padding fluid desktop (1024→1535: 24px→120px margin, 16px→32px padding).
 * Mobile/iPad giữ px-[20px] — không đổi layout <lg.
 */
export const PDP_MAIN_BOX_OUTER_CLASS =
  'px-[20px] lg:mx-[clamp(24px,calc(24px+(100vw-1024px)*0.187),120px)]';
export const PDP_MAIN_BOX_INNER_CLASS =
  'lg:p-[clamp(16px,calc(16px+(100vw-1024px)*0.031),32px)]';

/** Khoảng cách ảnh lớn ↔ cột thông tin desktop — 44px (2.75rem) */
export const PDP_IMAGE_CONTENT_GAP_CLASS = 'lg:gap-11';

/**
 * PDP desktop — grid 2 cột (Coolmate): mỗi cột ~50%, co khi thu hẹp viewport.
 * Gallery: thumb 40 + gap 8 + ảnh w-full trong cột.
 */
export const PDP_LAYOUT_CLASS = 'lg:grid lg:grid-cols-2 lg:items-start';
/** Cột gallery — min-w-0 để grid cho phép shrink (không w-max) */
export const PDP_GALLERY_COLUMN_CLASS = 'lg:min-w-0';
/**
 * Gallery sticky — giữ ảnh khi scroll cột phải; nhả khi bottom gợi ý = bottom ảnh.
 * top ≈ MainHeader 68px + khoảng thở khi header thu gọn (Coolmate).
 */
export const PDP_GALLERY_STICKY_CLASS = 'lg:sticky lg:top-[88px] lg:self-start';
export const PDP_GALLERY_WRAP_CLASS = 'w-full min-w-0';
export const PDP_INFO_COLUMN_CLASS = 'lg:min-w-0 lg:max-w-[586px]';

/** Wrapper ảnh chính trong gallery — fill cột desktop, flex-1 mobile */
export const PDP_MAIN_IMAGE_WRAP_CLASS = 'relative flex-1 min-w-0 lg:w-full lg:min-w-0';

/** PDP sidebar — card gợi ý xem thêm desktop 135×180px (ảnh) */
export const PDP_RELATED_SIDEBAR_CARD_WIDTH_CLASS = 'w-[135px]';
export const PDP_RELATED_SIDEBAR_IMAGE_CLASS = 'w-[135px] h-[180px] aspect-auto shrink-0';
export const PDP_RELATED_SIDEBAR_IMAGE_SIZES = '135px';

/** Sticky bar PDP desktop — che header site, chỉ dùng trên trang chi tiết SP */
export const PDP_STICKY_BAR_HEIGHT_PX = 115;
export const PDP_GALLERY_SCROLL_TRIGGER_RATIO = 0.5;
/** @deprecated Dùng PDP_STICKY_BAR_HEIGHT_PX — offset cũ khi bar nằm dưới header */
export const PDP_STICKY_BAR_HEADER_OFFSET_PX = 68;
export const PDP_STICKY_BAR_CLASS =
  'hidden lg:block fixed inset-x-0 top-0 z-[60] bg-white border-b border-gray-200 shadow-md h-[115px] transition-[transform,opacity] duration-200 ease-out will-change-transform';
/** Container sticky bar — full width, padding nhẹ (không mx-[120px] như PDP body) */
export const PDP_STICKY_BAR_CONTAINER_CLASS = 'w-full h-full px-[20px] lg:px-6';
/**
 * Sticky bar desktop — CTA tách 2 nút (Coolmate): qty pill trắng + nút thêm giỏ riêng.
 * Khác inline/mobile (pill gộp) — §VI-B J.5 ngoại lệ sticky.
 */
export const PDP_STICKY_BAR_CTA_WRAP_CLASS = 'flex items-center gap-3 shrink-0 pl-2';
export const PDP_STICKY_BAR_QTY_CLASS =
  'flex items-center rounded-full border border-gray-300 bg-white overflow-hidden h-[42px] shrink-0';
export const PDP_STICKY_BAR_QTY_BTN_CLASS =
  'w-10 h-full flex items-center justify-center text-brand-dark hover:bg-brand-gray disabled:opacity-40';
export const PDP_STICKY_BAR_QTY_VALUE_CLASS =
  'w-8 text-center text-sm font-bold text-brand-dark tabular-nums';
export const PDP_STICKY_BAR_ADD_BTN_CLASS =
  `h-[42px] min-w-[160px] px-8 gap-2 whitespace-nowrap text-sm ${PRIMARY_CTA_BTN_PILL_CLASS} ${PRIMARY_CTA_BTN_CORE_CLASS}`;
/** @deprecated Dùng PDP_STICKY_BAR_CONTAINER_CLASS */
export const PDP_STICKY_BAR_INNER_X_CLASS = 'lg:px-8 py-0';
/** Gallery sticky khi thanh PDP đang hiện (dưới bar 115px) */
export const PDP_GALLERY_STICKY_WITH_BAR_CLASS = 'lg:sticky lg:top-[115px] lg:self-start';

/**
 * Mobile/iPad — chừa chỗ cho StoryMenu fixed (story pills + PromotionBar) dưới header 84px.
 * Mobile 46px avatar · iPad 56px · promo bar ~32px.
 */
export const MOBILE_STORY_STRIP_SPACER_CLASS = 'lg:hidden h-[118px] md:h-[128px] shrink-0';

/**
 * StoryMenu — Coolmate.
 * Mobile <768: 46×46 · iPad/desktop: 56×56 · gap 12/24px · strip py 8px.
 */
export const STORY_CIRCLE_INNER_CLASS = 'w-[46px] h-[46px] md:w-[56px] md:h-[56px]';
export const STORY_CIRCLE_INNER_DESKTOP_CLASS = 'w-[56px] h-[56px]';
export const STORY_LIST_GAP_CLASS = 'gap-3 md:gap-6';
export const STORY_LIST_GAP_DESKTOP_CLASS = 'gap-6';
/** Mobile/iPad story strip — py 8px */
export const STORY_STRIP_PY_CLASS = 'py-2';
/** Desktop story strip — cách top 32px · bottom 20px (Coolmate) */
export const STORY_STRIP_DESKTOP_PADDING_CLASS = 'pt-8 pb-5';
/** StoryMenu desktop trang chủ */
export const STORY_STRIP_DESKTOP_SECTION_CLASS = 'bg-white';
/** StoryMenu desktop danh mục cấp 1 — cùng nền với CATEGORY_L1_SUBCATEGORY_SECTION_CLASS */
export const STORY_STRIP_DESKTOP_L1_SECTION_CLASS = MARKETING_SURFACE_ALT_CLASS;
export const STORY_LABEL_MAX_W_CLASS = 'max-w-[56px] md:max-w-[66px]';
export const STORY_LABEL_MAX_W_DESKTOP_CLASS = 'max-w-[66px]';
export const STORY_IMAGE_SIZES = '(max-width: 767px) 46px, 56px';
