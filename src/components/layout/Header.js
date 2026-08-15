'use client';

import { useState, useEffect, useSyncExternalStore } from 'react';
import { useScrollHeader } from '@/hooks/useScrollHeader';
import { cn } from '@/lib/utils';
import Topbar from '@/components/layout/Topbar';
import MainHeader from '@/components/layout/MainHeader';
import PromotionBar from '@/components/layout/PromotionBar';

function subscribeNoop() {
  return () => {};
}

/** SSR=false · client=true — tránh áp scroll state trước hydrate */
function useClientHydrated() {
  return useSyncExternalStore(subscribeNoop, () => true, () => false);
}

/*
  Kỹ thuật translateY toàn header:
  - Header luôn có chiều cao đầy đủ (Topbar + MainHeader + PromotionBar).
  - Khi scroll xuống: translateY(-topbarH) → Topbar trượt ra khỏi viewport,
    MainHeader xuất hiện ở top-0. KHÔNG thay đổi chiều cao → không gây reflow.
  - Khi scroll lên hoặc đầu trang: translateY(0) → Topbar trượt trở lại.
  - Spacer = header height - topbar height (phần luôn visible):
      Mobile:  52px (MainHeader)
      Desktop: 68px MainHeader + 32px PromotionBar = 100px
*/

/**
 * @param {{ initialLoggedIn: boolean }} props
 */
export default function Header({ initialLoggedIn }) {
  const { scrolled, scrollDir } = useScrollHeader();

  /*
    allowTransition = false trên render đầu tiên để tránh flash:
    - Server render: scrolled=false → PromotionBar visible, Topbar visible
    - Client hydrate: scrolled có thể = true (đã scroll) → nếu có transition
      thì PromotionBar sẽ animate collapse → user thấy nhấp nháy
    - Sau 1 RAF: allowTransition=true → transition hoạt động bình thường
  */
  const [allowTransition, setAllowTransition] = useState(false);
  const hydrated = useClientHydrated();

  useEffect(() => {
    const id = requestAnimationFrame(() => setAllowTransition(true));
    return () => cancelAnimationFrame(id);
  }, []);

  /* Chờ hydrate xong mới áp scroll state — khớp HTML server, tránh CLS header */
  const safeScrolled = hydrated ? scrolled : false;
  const safeScrollDir = hydrated ? scrollDir : null;

  // Ẩn Topbar khi scroll xuống; hiện lại khi scroll lên hoặc đầu trang
  const hideTopbar = safeScrolled && safeScrollDir !== 'up';

  return (
    <>
      <header
        data-fixed-chrome=""
        className={cn(
          'fixed top-0 left-0 w-full z-50 will-change-transform',
          allowTransition && 'transition-transform duration-200 ease-out',
          hideTopbar ? '-translate-y-[32px]' : 'translate-y-0',
        )}
      >
        <Topbar />
        <MainHeader initialLoggedIn={initialLoggedIn} />

        {/* PromotionBar — desktop only */}
        <div className={cn(
          'hidden lg:grid',
          allowTransition && 'transition-[grid-template-rows] duration-200 ease-out',
          safeScrolled ? 'grid-rows-[0fr]' : 'grid-rows-[1fr]',
        )}>
          <div className="overflow-hidden">
            <PromotionBar />
          </div>
        </div>
      </header>

      {/*
        Spacer = full header height (bao gồm Topbar):
          Mobile:  Topbar(32) + MainHeader(52) = 84px
          Desktop: Topbar(32) + MainHeader(68) + PromotionBar(32) = 132px
        translateY không ảnh hưởng document flow → spacer không cần đổi theo scroll.
        Khi scrolled + hideTopbar: header translate -32px, phần gap 32px chỉ xuất hiện
        ở scroll 8–32px rồi tự đóng khi content scroll lên lấp đầy.
      */}
      <div className="h-[84px] lg:h-[132px] shrink-0" aria-hidden="true" />
    </>
  );
}
