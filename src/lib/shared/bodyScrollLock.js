/** @type {number} */
let lockCount = 0;

/**
 * Đo độ rộng scrollbar — chỉ dùng fallback @supports not (scrollbar-gutter: stable).
 * @returns {number}
 */
function measureScrollbarWidth() {
  if (typeof window === 'undefined') return 0;
  if (typeof CSS !== 'undefined' && CSS.supports?.('scrollbar-gutter', 'stable')) {
    return 0;
  }
  return Math.max(0, window.innerWidth - document.documentElement.clientWidth);
}

/**
 * Khóa scroll — html overflow hidden; gutter stable giữ layout (không bù padding header).
 */
export function lockBodyScroll() {
  if (typeof document === 'undefined') return;

  lockCount += 1;
  if (lockCount > 1) return;

  const scrollbarWidth = measureScrollbarWidth();
  if (scrollbarWidth > 0) {
    document.documentElement.style.setProperty('--gm-scrollbar-width', `${scrollbarWidth}px`);
  }
  document.documentElement.setAttribute('data-scroll-locked', '');
}

/** Mở khóa scroll — ref-count an toàn khi nhiều overlay cùng lúc. */
export function unlockBodyScroll() {
  if (typeof document === 'undefined') return;

  lockCount = Math.max(0, lockCount - 1);
  if (lockCount > 0) return;

  document.documentElement.removeAttribute('data-scroll-locked');
  document.documentElement.style.removeProperty('--gm-scrollbar-width');
}
