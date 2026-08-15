import Link from 'next/link';
import BackToTop from '@/components/common/BackToTop';
import PageContainer from '@/components/common/PageContainer';
import { FOOTER_SHELL_CLASS, FOOTER_SOCIAL_LINK_CLASS } from '@/lib/shared/breakpoints';

/** Cố định năm — tránh `new Date()` trong static shell (cacheComponents). */
const COPYRIGHT_YEAR = 2026;

/* ─────────────────────────────────────────────────────────────
   DỮ LIỆU FOOTER — 5 cột link điều hướng
───────────────────────────────────────────────────────────── */
const FOOTER_COLS = [
  {
    heading: 'Tài khoản',
    links: [
      { label: 'Đăng nhập', href: '/dang-nhap' },
      { label: 'Đăng ký', href: '/dang-ky' },
      { label: 'Đơn hàng của tôi', href: '/tai-khoan/don-hang' },
      { label: 'Điểm thưởng', href: '/tai-khoan/diem-thuong' },
      { label: 'Sổ địa chỉ', href: '/tai-khoan/dia-chi' },
    ],
  },
  {
    heading: 'Chính sách',
    links: [
      { label: 'Chính sách đổi trả', href: '/chinh-sach-doi-tra' },
      { label: 'Chính sách bảo mật', href: '/chinh-sach-bao-mat' },
      { label: 'Điều khoản sử dụng', href: '/dieu-khoan-su-dung' },
      { label: 'Chính sách vận chuyển', href: '/chinh-sach-van-chuyen' },
      { label: 'Hướng dẫn thanh toán', href: '/huong-dan-thanh-toan' },
    ],
  },
  {
    heading: 'Chăm sóc khách hàng',
    links: [
      { label: 'Trung tâm hỗ trợ', href: '/ho-tro' },
      { label: 'Câu hỏi thường gặp', href: '/faq' },
      { label: 'Hướng dẫn mua hàng', href: '/huong-dan-mua-hang' },
      { label: 'Liên hệ', href: '/lien-he' },
      { label: 'Góc sức khỏe & Blog', href: '/blog' },
    ],
  },
  {
    heading: 'Về GreenMate',
    links: [
      { label: 'Về chúng tôi', href: '/ve-greenmate' },
      { label: 'CXP by GreenMate', href: '/cxp-by-greenmate' },
      { label: 'Care & Share', href: '/care-and-share' },
      { label: 'Tuyển dụng', href: '/tuyen-dung' },
      { label: 'Tin tức', href: '/tin-tuc' },
    ],
  },
  {
    heading: 'Hệ thống cửa hàng',
    links: [
      { label: 'TP. Hồ Chí Minh', href: '/he-thong-cua-hang#hcm' },
      { label: 'Hà Nội', href: '/he-thong-cua-hang#hn' },
      { label: 'Đà Nẵng', href: '/he-thong-cua-hang#dn' },
      { label: 'Tìm cửa hàng gần nhất', href: '/tim-cua-hang' },
    ],
  },
];

/* ── SVG Social Icons — màu thương hiệu từng nền tảng ── */
function IconFacebook() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="#1877F2" aria-hidden="true">
      <path d="M24 12.073c0-6.627-5.373-12-12-12S0 5.446 0 12.073c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z" />
    </svg>
  );
}

function IconInstagram() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true">
      <defs>
        <linearGradient id="footer-ig-gradient" x1="0%" y1="100%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#F58529" />
          <stop offset="50%" stopColor="#DD2A7B" />
          <stop offset="100%" stopColor="#8134AF" />
        </linearGradient>
      </defs>
      <rect x="2" y="2" width="20" height="20" rx="5" fill="url(#footer-ig-gradient)" />
      <circle cx="12" cy="12" r="4.5" fill="none" stroke="#fff" strokeWidth="1.75" />
      <circle cx="17.2" cy="6.8" r="1.1" fill="#fff" />
    </svg>
  );
}

function IconYoutube() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true">
      <path
        fill="#FF0000"
        d="M22.54 6.42a2.78 2.78 0 0 0-1.95-1.96C18.88 4 12 4 12 4s-6.88 0-8.59.46a2.78 2.78 0 0 0-1.95 1.96A29 29 0 0 0 1 12a29 29 0 0 0 .46 5.58A2.78 2.78 0 0 0 3.41 19.6C5.12 20 12 20 12 20s6.88 0 8.59-.46a2.78 2.78 0 0 0 1.95-1.95A29 29 0 0 0 23 12a29 29 0 0 0-.46-5.58z"
      />
      <polygon points="9.75 15.02 15.5 12 9.75 8.98 9.75 15.02" fill="#fff" />
    </svg>
  );
}

function IconZalo() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true">
      <rect width="24" height="24" rx="6" fill="#0068FF" />
      <text x="3.5" y="16.5" fontSize="9" fontWeight="bold" fill="#fff"
        fontFamily="Arial, sans-serif">Zalo</text>
    </svg>
  );
}

const SOCIAL_LINKS = [
  { label: 'Facebook', href: 'https://facebook.com/greenmate', Icon: IconFacebook },
  { label: 'Instagram', href: 'https://instagram.com/greenmate', Icon: IconInstagram },
  { label: 'YouTube', href: 'https://youtube.com/@greenmate', Icon: IconYoutube },
  { label: 'Zalo', href: 'https://zalo.me/greenmate', Icon: IconZalo },
];

/* ═══════════════════════════════════════════════════════════════
   Footer — Server Component (tĩnh, không cần 'use client')
   BackToTop được import riêng là Client Component.
═══════════════════════════════════════════════════════════════ */
export default function Footer() {
  return (
    <>
      {/* Nút Back to Top — xuất hiện trên mọi trang */}
      <BackToTop />

      <footer className={FOOTER_SHELL_CLASS}>

        {/* ══════════════════════════════════════════════════
            TOP FOOTER — Liên hệ & mạng xã hội
            ══════════════════════════════════════════════════ */}
        <div className="border-b border-white/10">
          <PageContainer innerClassName="py-8 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">

            {/* Cụm trái — Tiêu đề + liên hệ */}
            <div className="flex flex-col gap-3">
              <p className="text-brand-light font-extrabold text-xl lg:text-2xl tracking-wide">
                GreenMate lắng nghe bạn!
              </p>
              <div className="flex flex-col sm:flex-row gap-3 sm:gap-8 text-sm">
                <a
                  href="tel:19001234"
                  className="flex items-center gap-2 hover:text-brand-accent transition-colors duration-200"
                  aria-label="Gọi hotline GreenMate"
                >
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none"
                    stroke="currentColor" strokeWidth="2" strokeLinecap="round"
                    strokeLinejoin="round" aria-hidden="true">
                    <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07
                      A19.5 19.5 0 0 1 4.69 12 19.79 19.79 0 0 1 1.61 3.38
                      A2 2 0 0 1 3.6 1.21h3a2 2 0 0 1 2 1.72
                      c.127.96.361 1.903.7 2.81a2 2 0 0 1-.45 2.11L7.91 8.91
                      a16 16 0 0 0 6 6l.91-.91a2 2 0 0 1 2.11-.45
                      c.907.339 1.85.573 2.81.7A2 2 0 0 1 22 16.92z" />
                  </svg>
                  <span className="font-semibold text-brand-light">1900 1234</span>
                  <span className="text-white/50 text-xs">(8:00 – 22:00)</span>
                </a>

                <a
                  href="mailto:support@greenmate.vn"
                  className="flex items-center gap-2 hover:text-brand-accent transition-colors duration-200"
                  aria-label="Email GreenMate"
                >
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none"
                    stroke="currentColor" strokeWidth="2" strokeLinecap="round"
                    strokeLinejoin="round" aria-hidden="true">
                    <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4
                      c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z" />
                    <polyline points="22,6 12,13 2,6" />
                  </svg>
                  <span>support@greenmate.vn</span>
                </a>
              </div>
            </div>

            {/* Cụm phải — Icon mạng xã hội */}
            <div className="flex items-center gap-3" aria-label="Mạng xã hội GreenMate">
              {SOCIAL_LINKS.map(({ label, href, Icon }) => (
                <a
                  key={label}
                  href={href}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={label}
                  className={FOOTER_SOCIAL_LINK_CLASS}
                >
                  <Icon />
                </a>
              ))}
            </div>
          </PageContainer>
        </div>

        {/* ══════════════════════════════════════════════════
            MAIN FOOTER — 5 cột link điều hướng
            ══════════════════════════════════════════════════ */}
        <PageContainer innerClassName="py-10">
          <div className="grid grid-cols-2 lg:grid-cols-5 gap-8">
            {FOOTER_COLS.map((col) => (
              <div key={col.heading}>
                <h3 className="text-brand-light font-bold text-sm uppercase
                  tracking-wider mb-4 pb-2 border-b border-white/10">
                  {col.heading}
                </h3>
                <ul className="flex flex-col gap-2.5">
                  {col.links.map((link) => (
                    <li key={link.href}>
                      <Link
                        href={link.href}
                        className="text-sm text-white/60 hover:text-brand-accent
                          hover:translate-x-1 transition-all duration-150 inline-block"
                      >
                        {link.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </PageContainer>

        {/* ══════════════════════════════════════════════════
            BOTTOM BAR — Copyright
            ══════════════════════════════════════════════════ */}
        <div className="border-t border-white/10">
          <PageContainer innerClassName="py-5 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-white/40">
            <p>© {COPYRIGHT_YEAR} GreenMate. Bảo lưu mọi quyền.</p>
            <p className="text-center">
              Hạt dinh dưỡng &amp; sữa hạt organic cao cấp — Giao hàng toàn quốc
            </p>
          </PageContainer>
        </div>

      </footer>
    </>
  );
}
