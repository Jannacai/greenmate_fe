'use client';

import { useState, useEffect } from 'react';
import {
  PROMOTION_BAR_MESSAGE_CLASS,
  PROMOTION_BAR_SHELL_CLASS,
} from '@/lib/shared/breakpoints';

const MESSAGES = [
  'Miễn phí vận chuyển cho đơn hàng từ 200K',
  'Nhận ngay gói voucher trị giá 50K hàng ngày',
  'Nhận túi xách đeo tay cho đơn hàng từ 500K',
];

const INTERVAL_MS = 5000;

export default function PromotionBar() {
  const [index, setIndex] = useState(0);
  const [animKey, setAnimKey] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => {
      setIndex((prev) => (prev + 1) % MESSAGES.length);
      setAnimKey((prev) => prev + 1);
    }, INTERVAL_MS);

    return () => clearInterval(timer);
  }, []);

  return (
    <div className={PROMOTION_BAR_SHELL_CLASS}>
      <span key={animKey} className={PROMOTION_BAR_MESSAGE_CLASS}>
        {MESSAGES[index]}
      </span>
    </div>
  );
}
