'use client';

import { IconShare } from '@/components/product/pdp/PdpIcons';

/**
 * Nút chia sẻ Web Share API — client island nhỏ trên PDP.
 * @param {{ productName: string }} props
 */
export default function ProductShareButton({ productName }) {
  return (
    <button
      type="button"
      className="flex items-center gap-1 text-xs text-brand-primary hover:underline"
      onClick={() => {
        if (typeof navigator !== 'undefined' && navigator.share) {
          navigator.share({ title: productName, url: window.location.href });
        }
      }}
    >
      <IconShare />
      Chia sẻ
    </button>
  );
}
