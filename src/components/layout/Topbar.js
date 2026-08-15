import Link from 'next/link';
import PageContainer from '@/components/common/PageContainer';
import {
  TOPBAR_DIVIDER_CLASS,
  TOPBAR_LINK_CLASS,
  TOPBAR_SHELL_CLASS,
} from '@/lib/shared/breakpoints';

const LEFT_LINKS = [
  { label: 'VỀ GREENMATE', href: '/ve-greenmate' },
  { label: 'CXP BY GREENMATE', href: '/cxp-by-greenmate' },
  { label: 'CARE & SHARE', href: '/care-and-share' },
];

const RIGHT_LINKS = [
  { label: 'Coolclub', href: '/coolclub' },
  { label: 'Tìm cửa hàng', href: '/tim-cua-hang' },
  { label: 'Blog', href: '/blog' },
  { label: 'Đăng nhập', href: '/dang-nhap' },
];

export default function Topbar() {
  return (
    <div className={TOPBAR_SHELL_CLASS}>

      {/* ── Mobile: grid 3 cột full-width, h-8 cố định ── */}
      <nav aria-label="Điều hướng danh mục" className="lg:hidden">
        <ul className={`grid grid-cols-3 text-center h-8 w-full ${TOPBAR_DIVIDER_CLASS} divide-x`}>
          {LEFT_LINKS.map((link) => (
            <li key={link.href} className="flex items-center justify-center">
              <Link href={link.href} className={TOPBAR_LINK_CLASS}>
                {link.label}
              </Link>
            </li>
          ))}
        </ul>
      </nav>

      {/* ── Desktop: padding 60px cố định từ mép viewport ── */}
      <PageContainer className="hidden lg:block" innerClassName="flex h-8 items-center justify-between">

        <nav aria-label="Điều hướng danh mục bên trái">
          <ul className={`flex items-center h-full ${TOPBAR_DIVIDER_CLASS} divide-x`}>
            {LEFT_LINKS.map((link) => (
              <li key={link.href} className="px-3 first:pl-0">
                <Link href={link.href} className={TOPBAR_LINK_CLASS}>
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <nav aria-label="Điều hướng phụ bên phải">
          <ul className={`flex items-center h-full ${TOPBAR_DIVIDER_CLASS} divide-x`}>
            {RIGHT_LINKS.map((link) => (
              <li key={link.href} className="px-3 last:pr-0">
                <Link href={link.href} className={TOPBAR_LINK_CLASS}>
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

      </PageContainer>

    </div>
  );
}
