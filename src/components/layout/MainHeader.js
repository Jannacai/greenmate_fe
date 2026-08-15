'use client';

import { useState } from 'react';
import Link from 'next/link';
import Logo from '@/components/common/Logo';
import PageContainer from '@/components/common/PageContainer';
import CartHeaderButton from '@/components/features/CartMini/CartHeaderButton';
import CartSessionBootstrap from '@/components/features/CartMini/CartSessionBootstrap';
import HeaderAuthButton from '@/components/auth/HeaderAuthButton';
import HeaderAuthIcon from '@/components/auth/HeaderAuthIcon';
import { cn } from '@/lib/utils';
import { useSearchUiStore } from '@/stores/useSearchUiStore';
import {
  CART_HEADER_BADGE_DESKTOP_CLASS,
  CART_HEADER_BADGE_MOBILE_CLASS,
  HEADER_DESKTOP_ACTION_ICON_BTN_CLASS,
  HEADER_DESKTOP_SEARCH_ICON_BTN_CLASS,
  HEADER_DESKTOP_SEARCH_INPUT_WRAP_CLASS,
  HEADER_MOBILE_ICON_BTN_AUTH_CLASS,
  HEADER_MOBILE_ICON_BTN_CART_CLASS,
  HEADER_MOBILE_ICON_BTN_MENU_CLASS,
  HEADER_MOBILE_ICON_BTN_SEARCH_CLASS,
} from '@/lib/shared/breakpoints';
import { PAGE_PADDING_X_CLASS } from '@/lib/shared/pageLayout';

/* ─────────────────────────────────────────
   DỮ LIỆU NAV + MEGA MENU (placeholder)
   Mỗi item có key riêng để khớp với state
───────────────────────────────────────── */
const NAV_LINKS = [
  { key: 'hat', label: 'Hạt khô', href: '/hat-dinh-duong' },
  { key: 'sua', label: 'Sữa hạt', href: '/sua-hat-organic' },
  { key: 'combo', label: 'Combo', href: '/combo-tiet-kiem' },
  { key: 'qua', label: 'Voucher', href: '/voucher' },
];

const MEGA_MENU = {
  hat: [
    { title: 'Hạt Nguyên Chất', items: ['Hạnh nhân rang muối', 'Óc chó tươi nguyên vỏ', 'Hạt điều rang bơ', 'Macadamia premium'] },
    { title: 'Hạt Mix Cao Cấp', items: ['Mix 5 loại hạt', 'Mix hạt năng lượng', 'Mix hạt Keto', 'Mix hạt mẹ bầu'] },
    { title: 'Hạt Theo Mùa', items: ['Dẻ cười rang muối', 'Hạt bí đỏ rang', 'Hạt hướng dương'] },
  ],
  sua: [
    { title: 'Sữa Hạt Tươi', items: ['Sữa hạnh nhân không đường', 'Sữa óc chó mật ong', 'Sữa macadamia organic'] },
    { title: 'Sữa Hạt Bột', items: ['Bột sữa hạt mix 7 loại', 'Bột protein thực vật', 'Bột ngũ cốc organic'] },
  ],
  combo: [
    { title: 'Combo Gia Đình', items: ['Combo 3 loại 500g', 'Combo 5 loại 1kg', 'Combo healthy tháng'] },
    { title: 'Combo Quà Tặng', items: ['Hộp quà premium', 'Giỏ quà organic', 'Set quà doanh nghiệp'] },
  ],
  qua: [
    { title: 'Voucher', items: ['Voucher 100k', 'Voucher 200k', 'Voucher 500k'] },
    { title: 'Quà Doanh Nghiệp', items: ['Set quà sức khỏe', 'Quà tặng đối tác', 'Gói bulk doanh nghiệp'] },
  ],
};

/* ── SVG Icons ── */
function IconMenu() {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none"
      stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
      <line x1="3" y1="6" x2="21" y2="6" />
      <line x1="3" y1="12" x2="21" y2="12" />
      <line x1="3" y1="18" x2="21" y2="18" />
    </svg>
  );
}

function IconSearch({ size = 20 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none"
      stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"
      aria-hidden="true">
      <circle cx="11" cy="11" r="8" />
      <line x1="21" y1="21" x2="16.65" y2="16.65" />
    </svg>
  );
}

/* ─────────────────────────────────────────
   MAIN COMPONENT
───────────────────────────────────────── */
/**
 * @param {{ initialLoggedIn: boolean }} props
 */
export default function MainHeader({ initialLoggedIn }) {
  const [activeMenu, setActiveMenu] = useState(null);
  const openSearch = useSearchUiStore((s) => s.openSearch);

  const currentMegaMenu = activeMenu ? MEGA_MENU[activeMenu] : null;

  return (
    /*  onMouseLeave bao toàn bộ wrapper (nav bar + dropdown):
        chuột ra khỏi vùng này → đóng menu tự động  */
    <div
      data-header-bar=""
      className="relative bg-white border-b border-gray-100 h-[52px] lg:h-[68px]"
      onMouseLeave={() => setActiveMenu(null)}
    >

      {/* MOBILE + iPad — giống phone, ẩn từ lg */}
      <div className={cn(
        'flex lg:hidden items-center justify-between h-full w-full max-w-[1440px] mx-auto',
        PAGE_PADDING_X_CLASS,
      )}>

        <div className="flex items-center text-brand-dark">
          <button
            type="button"
            aria-label="Mở menu điều hướng"
            className={HEADER_MOBILE_ICON_BTN_MENU_CLASS}
          >
            <IconMenu />
          </button>
          <button
            type="button"
            aria-label="Tìm kiếm sản phẩm"
            className={HEADER_MOBILE_ICON_BTN_SEARCH_CLASS}
            onClick={openSearch}
          >
            <IconSearch />
          </button>
        </div>

        <Logo />

        <div className="flex items-center text-brand-dark">
          <HeaderAuthButton
            initialLoggedIn={initialLoggedIn}
            className={HEADER_MOBILE_ICON_BTN_AUTH_CLASS}
          >
            <HeaderAuthIcon initialLoggedIn={initialLoggedIn} />
          </HeaderAuthButton>
          <CartHeaderButton
            className={HEADER_MOBILE_ICON_BTN_CART_CLASS}
            badgeClassName={CART_HEADER_BADGE_MOBILE_CLASS}
          />
        </div>

      </div>

      {/* DESKTOP — chỉ lg+, layout 3 cột Coolmate */}
      <PageContainer className="hidden lg:block h-full" innerClassName="flex items-center h-full">

        <div className="flex-1 flex items-center">
          <Logo />
        </div>

        <nav aria-label="Danh mục sản phẩm" className="h-full flex items-center mr-[35px]">
          <ul className="flex items-center gap-[56px] h-full">
            {NAV_LINKS.map((link) => (
              <li
                key={link.key}
                className="group relative h-full flex items-center"
                onMouseEnter={() => setActiveMenu(link.key)}
              >
                <Link
                  href={link.href}
                  className={cn(
                    'text-base font-bold uppercase text-brand-dark',
                    'hover:text-brand-primary transition-colors duration-200 whitespace-nowrap',
                  )}
                >
                  {link.label}
                </Link>

                <span className={cn(
                  'absolute bottom-0 left-0 w-full h-[2px] bg-brand-primary',
                  'scale-x-0 group-hover:scale-x-100 origin-left transition-transform duration-300',
                )} />
              </li>
            ))}
          </ul>
        </nav>

        <div className="flex-1 flex items-center justify-end gap-4">

          <button
            type="button"
            aria-label="Tìm kiếm sản phẩm"
            className={HEADER_DESKTOP_SEARCH_ICON_BTN_CLASS}
            onClick={openSearch}
          >
            <IconSearch size={22} />
          </button>

          <div
            className={HEADER_DESKTOP_SEARCH_INPUT_WRAP_CLASS}
            onClick={openSearch}
            onKeyDown={(event) => {
              if (event.key === 'Enter' || event.key === ' ') {
                event.preventDefault();
                openSearch();
              }
            }}
            role="button"
            tabIndex={0}
            aria-label="Mở tìm kiếm sản phẩm"
          >
            <input
              type="search"
              readOnly
              placeholder="Tìm kiếm..."
              aria-label="Tìm kiếm sản phẩm"
              className={cn(
                'w-full h-full rounded-[9999px] border border-gray-300 bg-white',
                'pl-4 pr-11 text-sm font-semibold text-brand-dark placeholder:text-gray-400 placeholder:font-normal',
                'focus:outline-none focus:ring-2 focus:ring-brand-primary/30 focus:border-brand-primary',
                'transition-colors duration-200 cursor-pointer',
              )}
            />
            <span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-gray-400">
              <IconSearch size={20} />
            </span>
          </div>

          <div className="flex shrink-0 items-center gap-4 text-brand-dark">
            <HeaderAuthButton
              initialLoggedIn={initialLoggedIn}
              aria-label="Đơn hàng của tôi"
              className={HEADER_DESKTOP_ACTION_ICON_BTN_CLASS}
            >
              <HeaderAuthIcon initialLoggedIn={initialLoggedIn} />
            </HeaderAuthButton>
            <CartHeaderButton
              className={HEADER_DESKTOP_ACTION_ICON_BTN_CLASS}
              badgeClassName={CART_HEADER_BADGE_DESKTOP_CLASS}
            />
          </div>

        </div>
      </PageContainer>

      {/* ══════════════════════════════════════
          MEGA MENU DROPDOWN
          - absolute top-full: bám ngay dưới thanh nav trắng
          - opacity + translate-y: hiệu ứng mở/đóng mượt mà
          - onMouseEnter giữ menu mở khi chuột di chuyển xuống dropdown
          ══════════════════════════════════════ */}
      {/*
        Padding 60px từ mép viewport; panel trắng max 1440px căn giữa trong vùng đó.
      */}
      <div
        className={cn(
            'absolute top-full left-0 right-0 z-40',
            PAGE_PADDING_X_CLASS,
            'transition-all duration-200 ease-in-out',
            activeMenu
              ? 'opacity-100 translate-y-0 pointer-events-auto'
              : 'opacity-0 -translate-y-2 pointer-events-none',
          )}
      >
        <div
          className={cn(
            'max-w-[1440px] mx-auto rounded-2xl bg-white shadow-xl overflow-hidden border border-gray-200',
          )}
        >
        {currentMegaMenu && (
          <div className="py-10 px-4 lg:px-6 grid grid-cols-4 gap-8">
            {currentMegaMenu.map((col) => (
              <div key={col.title}>
                {/* Tiêu đề cột — text-sm (14px), font-semibold (600) + mũi tên xanh bên phải */}
                <h3 className={cn(
                  'flex items-center justify-between gap-2',
                  'text-sm font-semibold uppercase text-brand-primary tracking-widest mb-4 pb-2',
                  'border-b border-brand-primary/20',
                )}>
                  <span>{col.title}</span>
                  <svg
                    width="15" height="15" viewBox="0 0 24 24"
                    fill="none" stroke="currentColor"
                    strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"
                    className="shrink-0" aria-hidden="true"
                  >
                    <polyline points="9 18 15 12 9 6" />
                  </svg>
                </h3>
                {/* Danh sách item — text-[15px], font-medium (500), xám đậm */}
                <ul className="flex flex-col gap-2.5">
                  {col.items.map((item) => (
                    <li key={item}>
                      <Link
                        href="#"
                        className={cn(
                          'group/item flex items-center justify-between gap-2',
                          'text-[15px] font-medium text-gray-700',
                          'hover:text-brand-primary hover:translate-x-1',
                          'transition-all duration-150',
                        )}
                      >
                        <span>{item}</span>
                        <svg
                          width="14" height="14" viewBox="0 0 24 24"
                          fill="none" stroke="currentColor"
                          strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"
                          className="shrink-0 opacity-0 group-hover/item:opacity-100 transition-opacity duration-150"
                          aria-hidden="true"
                        >
                          <polyline points="9 18 15 12 9 6" />
                        </svg>
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        )}
        </div>
      </div>

      <CartSessionBootstrap />

    </div>
  );
}
