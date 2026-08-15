'use client';

import { useEffect, useState } from 'react';
import { PDP_GALLERY_SCROLL_TRIGGER_RATIO } from '@/lib/shared/breakpoints';

/**
 * Thanh sticky PDP desktop:
 * - Hiện khi scroll xuống qua ~50% ảnh lớn (điểm giữa ảnh vượt mép trên viewport).
 * - Giữ hiện đến hết trang (kể cả khi ảnh đã cuộn ra khỏi màn hình).
 * - Chỉ ẩn khi cuộn lên lại và điểm giữa ảnh nằm trong/ dưới viewport (halfY ≥ 0).
 *
 * @param {{ galleryRef: React.RefObject<HTMLElement | null>, enabled?: boolean }} options
 * @returns {boolean}
 */
export function usePdpStickyBarVisible({ galleryRef, enabled = true }) {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if (!enabled) {
      setVisible(false);
      return undefined;
    }

    let raf = 0;

    const update = () => {
      const el = galleryRef.current;
      if (!el) return;

      const rect = el.getBoundingClientRect();
      const halfY = rect.top + rect.height * PDP_GALLERY_SCROLL_TRIGGER_RATIO;
      /** Điểm giữa ảnh đã vượt mép trên → bật; cuộn lên khi halfY ≥ 0 → tắt */
      setVisible(halfY < 0);
    };

    const onScroll = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(update);
    };

    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });
    update();

    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
      cancelAnimationFrame(raf);
    };
  }, [enabled, galleryRef]);

  return visible;
}

/**
 * Thanh CTA cố định mobile/iPad (Coolmate):
 * - Bám bottom khi anchor inline còn nằm dưới viewport (chưa cuộn tới nút trong luồng).
 * - Ẩn khi anchor vào màn hình hoặc đã cuộn qua (xem inline bar trong page).
 *
 * @param {{ anchorRef: React.RefObject<HTMLElement | null>, enabled?: boolean }} options
 * @returns {boolean}
 */
export function usePdpMobileFixedBarVisible({ anchorRef, enabled = true }) {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if (!enabled) {
      setVisible(false);
      return undefined;
    }

    let raf = 0;

    const update = () => {
      const el = anchorRef.current;
      if (!el) return;

      const { top } = el.getBoundingClientRect();
      setVisible(top > window.innerHeight);
    };

    const onScroll = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(update);
    };

    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });
    update();

    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
      cancelAnimationFrame(raf);
    };
  }, [enabled, anchorRef]);

  return visible;
}
