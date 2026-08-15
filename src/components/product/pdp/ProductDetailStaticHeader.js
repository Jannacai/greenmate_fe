import { IconStar } from '@/components/product/pdp/PdpIcons';
import ProductShareButton from '@/components/product/pdp/ProductShareButton';
import {
  PDP_PRODUCT_TITLE_CLASS,
  PDP_RATING_ROW_CLASS,
  PDP_RATING_STAR_SIZE_CLASS,
} from '@/lib/shared/breakpoints';
import { cn } from '@/lib/utils';

/**
 * Header PDP SSR — h1 + rating + chia sẻ (island nhỏ).
 * Giá / biến thể / CTA nằm trong ProductDetailClient.
 *
 * @param {{ product: import('@/lib/api/product').Product }} props
 */
export default function ProductDetailStaticHeader({ product }) {
  const rating = product.product_ratingAverage ?? 0;
  const soldLabel = product.product_quantity_sold > 0
    ? `(${product.product_quantity_sold.toLocaleString('vi-VN')})`
    : '';

  return (
    <section className="flex flex-col min-w-0">
      <h1 className={PDP_PRODUCT_TITLE_CLASS}>
        {product.product_name}
      </h1>
      <div className={PDP_RATING_ROW_CLASS}>
        {rating > 0 && (
          <div className="flex items-center gap-1">
            <div className="flex" aria-label={`Đánh giá ${rating} trên 5`}>
              {Array.from({ length: 5 }).map((_, i) => (
                <IconStar
                  key={i}
                  className={cn(
                    PDP_RATING_STAR_SIZE_CLASS,
                    i < Math.round(rating)
                      ? 'text-brand-dark'
                      : 'text-gray-200',
                  )}
                  filled={i < Math.round(rating)}
                />
              ))}
            </div>
            {soldLabel ? (
              <span className="text-xs text-gray-500">{soldLabel}</span>
            ) : null}
          </div>
        )}
        <ProductShareButton productName={product.product_name} />
      </div>
    </section>
  );
}
