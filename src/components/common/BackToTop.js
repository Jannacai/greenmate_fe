'use client';

import { useState, useEffect } from 'react';

function IconArrowUp() {
  return (
    <svg
      width="20" height="20" viewBox="0 0 24 24"
      fill="none" stroke="currentColor"
      strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"
      aria-hidden="true"
    >
      <polyline points="18 15 12 9 6 15" />
    </svg>
  );
}

/* ─────────────────────────────────────────────────────────────
   BackToTop — Nút cuộn về đầu trang, xuất hiện sau 300px scroll.
   fixed bottom-6 right-6 lg:right-10 z-50
   Ẩn/hiện bằng opacity + scale (không dùng display để animation mượt).
───────────────────────────────────────────────────────────── */
export default function BackToTop() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    let rafId = null;

    const onScroll = () => {
      if (rafId) cancelAnimationFrame(rafId);
      rafId = requestAnimationFrame(() => {
        setVisible(Math.max(0, window.scrollY) > 300);
      });
    };

    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', onScroll);
      if (rafId) cancelAnimationFrame(rafId);
    };
  }, []);

  const scrollToTop = () => window.scrollTo({ top: 0, behavior: 'smooth' });

  return (
    <button
      type="button"
      onClick={scrollToTop}
      aria-label="Cuộn lên đầu trang"
      className={`
        fixed bottom-6 left-6 lg:left-10 z-50
        flex items-center justify-center
        w-11 h-11 rounded-full
        bg-brand-primary text-brand-light
        shadow-lg shadow-brand-primary/30
        transition-all duration-300
        hover:bg-brand-primary/85 hover:-translate-y-1 hover:shadow-xl
        active:scale-95
        ${visible
          ? 'opacity-100 scale-100 pointer-events-auto'
          : 'opacity-0 scale-75 pointer-events-none'
        }
      `}
    >
      <IconArrowUp />
    </button>
  );
}
