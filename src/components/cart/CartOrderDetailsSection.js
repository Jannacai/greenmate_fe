'use client';

import Image from 'next/image';
import { formatVnd } from '@/lib/mappers/cart';
import {
  CART_ITEM_NAME_CLASS,
  CART_ITEM_PRICE_CLASS,
  CART_ITEM_VARIANT_CLASS,
  CART_ORDER_DETAILS_IMAGE_SIZES,
  CART_ORDER_DETAILS_IMAGE_SPEC,
  CART_ORDER_DETAILS_LIST_CLASS,
  CART_ORDER_DETAILS_RETURN_NOTICE_CLASS,
  CART_ORDER_DETAILS_RETURN_NOTICE_LINK_CLASS,
  CART_ORDER_DETAILS_SECTION_CLASS,
  CART_ORDER_DETAILS_TITLE_CLASS,
} from '@/lib/shared/breakpoints';

/**
 * Chi tiết đơn hàng checkout mobile — ảnh 80×112 · padding list 8px · tên 16px · biến thể 14px.
 *
 * @param {{ items: import('@/lib/mappers/cart').CartMiniItem[] }} props
 */
export default function CartOrderDetailsSection({ items }) {
  if (!items.length) return null;

  return (
    <section className={CART_ORDER_DETAILS_SECTION_CLASS}>
      <h2 className={CART_ORDER_DETAILS_TITLE_CLASS}>Chi tiết đơn hàng</h2>

      <ul className={CART_ORDER_DETAILS_LIST_CLASS}>
        {items.map((item) => {
          const lineTotal = item.price * item.quantity;

          return (
            <li key={item.skuId} className="flex gap-3">
              <div className={CART_ORDER_DETAILS_IMAGE_SPEC.wrapperClass}>
                {item.image ? (
                  <Image
                    src={item.image}
                    alt={item.name}
                    fill
                    sizes={CART_ORDER_DETAILS_IMAGE_SIZES}
                    quality={85}
                    className="object-cover"
                  />
                ) : (
                  <div className="flex h-full w-full items-center justify-center text-xs text-gray-400">
                    Ảnh
                  </div>
                )}
              </div>

              <div className="flex min-w-0 flex-1 gap-2">
                <div className="min-w-0 flex-1">
                  <p className={CART_ITEM_NAME_CLASS}>{item.name}</p>
                  {item.variantLabel ? (
                    <p className={CART_ITEM_VARIANT_CLASS}>{item.variantLabel}</p>
                  ) : null}
                </div>

                <div className="flex shrink-0 flex-col items-end justify-between text-right">
                  <span className="text-sm text-gray-400">x{item.quantity}</span>
                  <span className={CART_ITEM_PRICE_CLASS}>
                    {formatVnd(lineTotal)}
                  </span>
                </div>
              </div>
            </li>
          );
        })}
      </ul>

      <p className={CART_ORDER_DETAILS_RETURN_NOTICE_CLASS}>
        Nếu bạn không hài lòng với sản phẩm của chúng tôi? Bạn hoàn toàn có thể trả lại sản phẩm.
        {' '}
        <span className={CART_ORDER_DETAILS_RETURN_NOTICE_LINK_CLASS}>Tìm hiểu thêm Tại đây</span>
      </p>
    </section>
  );
}
