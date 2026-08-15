'use client';

import { useEffect, useState } from 'react';

/**
 * Trả `true` khi nội dung trong container tràn chiều cao — dùng để bật scroll có điều kiện.
 *
 * @param {React.RefObject<HTMLElement | null>} ref
 * @param {unknown[]} deps — phụ thuộc re-measure (data, tab, mở modal…)
 * @returns {boolean}
 */
export function useOverflowScroll(ref, deps = []) {
  const [canScroll, setCanScroll] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) {
      setCanScroll(false);
      return undefined;
    }

    const measure = () => {
      setCanScroll(el.scrollHeight > el.clientHeight + 1);
    };

    measure();

    const observer = new ResizeObserver(measure);
    observer.observe(el);
    for (const child of el.children) {
      observer.observe(child);
    }

    return () => observer.disconnect();
  }, [ref, ...deps]);

  return canScroll;
}
