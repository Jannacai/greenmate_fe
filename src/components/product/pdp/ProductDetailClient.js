'use client';

import { useCallback, useMemo, useRef, useState, useTransition } from 'react';
import { IconTruck } from '@/components/product/pdp/PdpIcons';
import PdpAddToCartBarRow from '@/components/product/pdp/PdpAddToCartBarRow';
import ProductGallery from '@/components/product/pdp/ProductGallery';
import ProductPdpStickyBar from '@/components/product/pdp/ProductPdpStickyBar';
import ProductPdpVoucherSection from '@/components/product/pdp/ProductPdpVoucherSection';
import { useProductVariantUrl } from '@/hooks/useProductVariantUrl';
import { useClientHydrated } from '@/hooks/useClientHydrated';
import { addToCartFromPdp } from '@/lib/cart/addToCartClient';
import { writeCartUiSummary } from '@/lib/cart/cartOwnership';
import { resolveVideoPosterUrl } from '@/lib/shared/video';
import {
  getDefaultProductSku,
  getDefaultTierIdx,
  getProductGalleryImagesForSku,
} from '@/lib/products/productPdpDefaults';
import {
  findSkuByTier,
  formatSelectedVariationLabel,
  isOptionAvailable,
} from '@/lib/products/productSku';
import {
  pickGalleryPosterImage,
  resolveProductGalleryVideo,
} from '@/lib/products/productGalleryMedia';
import { resolveCartLinePricing, resolveProductCardPricing } from '@/lib/products/productPricing';
import { resolveVoucherStripForCard } from '@/lib/vouchers/productVoucher';
import { useCartUiStore } from '@/stores/useCartUiStore';
import { useIsDesktop } from '@/hooks/useBreakpoint';
import { usePdpMobileFixedBarVisible, usePdpStickyBarVisible } from '@/hooks/usePdpStickyBar';
import { pdpVariantOptionClass } from '@/lib/products/variationDisplay';
import {
  PDP_GALLERY_COLUMN_CLASS,
  PDP_GALLERY_STICKY_CLASS,
  PDP_GALLERY_STICKY_WITH_BAR_CLASS,
  PDP_GALLERY_WRAP_CLASS,
  PDP_IMAGE_CONTENT_GAP_CLASS,
  PDP_INFO_COLUMN_CLASS,
  PDP_LAYOUT_CLASS,
  PDP_PRICE_DISCOUNT_PCT_CLASS,
  PDP_PRICE_ORIGINAL_CLASS,
  PDP_PRICE_SALE_CLASS,
  PDP_RATING_DIVIDER_CLASS,
  PDP_VARIANT_LABEL_CLASS,
  PDP_ADD_TO_CART_BAR_WRAP_CLASS,
  PDP_MOBILE_FIXED_BAR_CLASS,
  PDP_MOBILE_FIXED_BAR_HIDDEN_CLASS,
  PDP_MOBILE_FIXED_BAR_SPACER_CLASS,
  PDP_MOBILE_FIXED_BAR_VARIANT_CLASS,
} from '@/lib/shared/breakpoints';
import { cn } from '@/lib/utils';

/**
 * Client island PDP — gallery overlay, giá theo SKU, biến thể URL, cart, sticky bar.
 * SSR shell: galleryStatic + headerStatic + policiesStatic + children (Server Components).
 *
 * @param {{
 *   product: import('@/lib/api/product').Product,
 *   galleryStatic: React.ReactNode,
 *   headerStatic: React.ReactNode,
 *   priceStatic: React.ReactNode,
 *   policiesStatic: React.ReactNode,
 *   children?: React.ReactNode,
 * }} props
 */
export default function ProductDetailClient({
  product,
  galleryStatic,
  headerStatic,
  priceStatic,
  policiesStatic,
  children,
}) {
  const {
    product_name,
    product_slug,
    product_category_slug,
    product_variations = [],
    product_skus = [],
    product_price_min,
    has_discount,
    product_discount_percentage,
    product_voucher: rawProductVoucher,
    active_voucher,
    has_voucher_discount,
    product_ratingAverage,
    product_quantity_sold,
  } = product;

  const defaultSku = useMemo(() => getDefaultProductSku(product), [product]);
  const defaultTierIdx = useMemo(
    () => getDefaultTierIdx(product, defaultSku),
    [product, defaultSku],
  );

  const { selectedTierIdx, selectOption: handleSelectOption } = useProductVariantUrl({
    variations: product_variations,
    skus: product_skus,
    defaultTierIdx,
  });

  const [quantity, setQuantity] = useState(1);
  const [addedFeedback, setAddedFeedback] = useState(false);
  const [addError, setAddError] = useState('');
  const [isAdding, startAddTransition] = useTransition();
  const setItemMeta = useCartUiStore((s) => s.setItemMeta);
  const galleryMeasureRef = useRef(null);
  const mobileCartAnchorRef = useRef(null);
  const galleryReady = useClientHydrated();
  const isDesktop = useIsDesktop();
  const stickyBarVisible = usePdpStickyBarVisible({
    galleryRef: galleryMeasureRef,
    enabled: isDesktop,
  });
  const mobileFixedBarVisible = usePdpMobileFixedBarVisible({
    anchorRef: mobileCartAnchorRef,
    enabled: !isDesktop,
  });

  const selectedSku = useMemo(
    () => findSkuByTier(product_skus, selectedTierIdx),
    [product_skus, selectedTierIdx],
  );

  const galleryVideo = useMemo(
    () => resolveProductGalleryVideo(product, selectedSku),
    [product, selectedSku],
  );

  const galleryImages = useMemo(() => {
    return getProductGalleryImagesForSku(product, selectedSku);
  }, [product, selectedSku]);

  const { displayPrice, displaySale, discountPct } = useMemo(
    () => resolveProductCardPricing(selectedSku, {
      product_price_min,
      has_discount,
      product_discount_percentage,
    }),
    [selectedSku, product_price_min, has_discount, product_discount_percentage],
  );

  const product_voucher = useMemo(
    () => resolveVoucherStripForCard(rawProductVoucher, active_voucher),
    [rawProductVoucher, active_voucher],
  );

  const variationLabel = formatSelectedVariationLabel(product_variations, selectedTierIdx);
  const hasSale = displaySale != null && displaySale < displayPrice;
  const thumbSrc = galleryVideo
    ? resolveVideoPosterUrl(galleryVideo, 'pdpThumb', pickGalleryPosterImage(galleryImages))
    : (galleryImages[0] ?? product.product_thumb);

  const handleAddToCart = useCallback(() => {
    if (!selectedSku || isAdding) return;

    const shopId = product.product_shop?.trim();
    if (!shopId) {
      setAddError('Không xác định được cửa hàng. Vui lòng thử lại sau.');
      return;
    }

    setAddError('');

    startAddTransition(async () => {
      const cartPricing = resolveCartLinePricing(selectedSku, { product_price_min });
      const display = {
        name: product_name,
        variantLabel: variationLabel,
        image: thumbSrc ?? '',
        price: cartPricing.price,
        originalPrice: cartPricing.originalPrice,
        productSlug: product_slug ?? '',
        productCategorySlug: product_category_slug ?? '',
      };

      const result = await addToCartFromPdp({
        productId: product._id,
        sku_id: selectedSku._id,
        shopId,
        quantity,
        display,
      });

      if (result.error) {
        setAddError(result.error);
        return;
      }

      useCartUiStore.getState().showAddSuccess({
        name: product_name,
        variantLabel: variationLabel,
        image: thumbSrc ?? '',
        price: cartPricing.price,
        originalPrice: cartPricing.originalPrice,
      });

      setItemMeta(selectedSku._id, display);
      writeCartUiSummary({
        items: result.items ?? [],
        subtotal: result.subtotal ?? 0,
        lineCount: result.lineCount ?? 0,
        totalQuantity: result.totalQuantity ?? 0,
      });

      setAddedFeedback(true);
      window.setTimeout(() => setAddedFeedback(false), 2500);
    });
  }, [
    selectedSku,
    isAdding,
    product.product_shop,
    product._id,
    product_name,
    product_slug,
    product_category_slug,
    product_price_min,
    variationLabel,
    thumbSrc,
    quantity,
    setItemMeta,
  ]);

  const fmt = (n) => n?.toLocaleString('vi-VN') ?? '—';
  const rating = product_ratingAverage ?? 0;

  return (
    <>
      {isDesktop ? (
        <ProductPdpStickyBar
          visible={stickyBarVisible}
          productName={product_name}
          thumbSrc={thumbSrc}
          rating={rating}
          soldCount={product_quantity_sold}
          displayPrice={displayPrice}
          displaySale={displaySale}
          discountPct={discountPct}
          hasSale={hasSale}
          productVariations={product_variations}
          productSkus={product_skus}
          selectedTierIdx={selectedTierIdx}
          onSelectOption={handleSelectOption}
          quantity={quantity}
          onDecreaseQty={() => setQuantity((q) => Math.max(1, q - 1))}
          onIncreaseQty={() => setQuantity((q) => Math.min(99, q + 1))}
          onAddToCart={handleAddToCart}
          isAdding={isAdding}
          addedFeedback={addedFeedback}
          selectedSku={selectedSku}
        />
      ) : null}

      <div className={cn(PDP_LAYOUT_CLASS, PDP_IMAGE_CONTENT_GAP_CLASS)}>
        <div className={PDP_GALLERY_COLUMN_CLASS}>
          <div
            ref={galleryMeasureRef}
            className={stickyBarVisible ? PDP_GALLERY_STICKY_WITH_BAR_CLASS : PDP_GALLERY_STICKY_CLASS}
          >
            <div className={cn('relative w-full min-w-0', PDP_GALLERY_WRAP_CLASS)}>
              <div className={cn(galleryReady && 'invisible')} aria-hidden={galleryReady}>
                {galleryStatic}
              </div>
              <div
                className={cn(
                  'absolute inset-0',
                  galleryReady ? 'opacity-100' : 'opacity-0 pointer-events-none',
                )}
              >
                <ProductGallery
                  images={galleryImages}
                  videoUrl={galleryVideo}
                  productName={product_name}
                  voucher={product_voucher}
                  overlay
                />
              </div>
            </div>
          </div>
        </div>

        <div className={cn('mt-6 lg:mt-0 flex flex-col gap-4 min-w-0', PDP_INFO_COLUMN_CLASS)}>
          {headerStatic}

          <hr className={PDP_RATING_DIVIDER_CLASS} aria-hidden="true" />

          <div className="relative">
            <div className={cn(galleryReady && 'invisible')} aria-hidden={galleryReady}>
              {priceStatic}
            </div>
            <div
              className={cn(
                'absolute inset-0',
                galleryReady ? 'opacity-100' : 'opacity-0 pointer-events-none',
              )}
            >
              <div className="flex flex-col gap-1.5">
                {hasSale ? (
                  <>
                    <span className={PDP_PRICE_ORIGINAL_CLASS}>
                      {fmt(displayPrice)}đ
                    </span>
                    <div className="flex items-center flex-wrap gap-2">
                      <span className={PDP_PRICE_SALE_CLASS}>
                        {fmt(displaySale)}đ
                      </span>
                      {discountPct > 0 && (
                        <span className={PDP_PRICE_DISCOUNT_PCT_CLASS}>
                          -{discountPct}%
                        </span>
                      )}
                    </div>
                  </>
                ) : (
                  <span className={PDP_PRICE_SALE_CLASS}>
                    {fmt(displayPrice)}đ
                  </span>
                )}
                <div className="flex items-center gap-1.5 text-xs text-gray-600">
                  <IconTruck className="w-4 h-4 text-brand-primary" />
                  <span>Freeship đơn từ 299.000đ</span>
                </div>
              </div>
            </div>
          </div>

          {has_voucher_discount && product_voucher ? (
            <ProductPdpVoucherSection voucher={product_voucher} />
          ) : null}

          {has_voucher_discount && (
            <div className="rounded-xl bg-brand-gray px-3 py-2.5 text-xs md:text-sm text-gray-600">
              Ưu đãi đang áp dụng cho sản phẩm này — giá đã bao gồm voucher hệ thống.
            </div>
          )}

          {product_variations.map((variation, varIdx) => {
            if (!variation?.options?.length) return null;
            const selectedOpt = variation.options[selectedTierIdx[varIdx]];

            return (
              <div key={variation._id ?? varIdx} className="flex flex-col gap-2">
                <div className="flex items-center justify-between gap-2 min-w-0">
                  <p className={cn(PDP_VARIANT_LABEL_CLASS, 'min-w-0')}>
                    {variation.name}
                    {selectedOpt ? (
                      <span className="font-normal text-gray-600">: {selectedOpt}</span>
                    ) : null}
                  </p>
                </div>
                <div className="flex flex-wrap gap-2">
                  {variation.options.map((option, optIdx) => {
                    const isSelected = selectedTierIdx[varIdx] === optIdx;
                    const available = isOptionAvailable(
                      product_skus,
                      selectedTierIdx,
                      varIdx,
                      optIdx,
                    );

                    return (
                      <button
                        key={option}
                        type="button"
                        disabled={!available}
                        onClick={() => handleSelectOption(varIdx, optIdx)}
                        className={pdpVariantOptionClass(
                          isSelected,
                          !available && 'opacity-40 line-through cursor-not-allowed pointer-events-none border-dashed',
                        )}
                      >
                        {option}
                      </button>
                    );
                  })}
                </div>
              </div>
            );
          })}

          <div ref={mobileCartAnchorRef} className={PDP_ADD_TO_CART_BAR_WRAP_CLASS}>
            <PdpAddToCartBarRow
              quantity={quantity}
              onDecrease={() => setQuantity((q) => Math.max(1, q - 1))}
              onIncrease={() => setQuantity((q) => Math.min(99, q + 1))}
              onAdd={handleAddToCart}
              disabled={!selectedSku || isAdding}
              isAdding={isAdding}
              addedFeedback={addedFeedback}
            />
          </div>

          {addError ? (
            <p className="text-xs text-red-500" role="alert">{addError}</p>
          ) : null}

          {selectedSku && (
            <p className="hidden lg:block text-[11px] md:text-xs text-gray-500">
              Đã chọn: {variationLabel || selectedSku.sku_code}
            </p>
          )}

          <a
            href="#mo-ta-san-pham"
            className="text-center text-sm font-bold text-brand-dark underline underline-offset-4 hover:text-brand-primary transition-colors py-1"
          >
            Mô tả sản phẩm
          </a>

          {policiesStatic}
          {children}
        </div>
      </div>

      <div
        className={cn(
          PDP_MOBILE_FIXED_BAR_CLASS,
          !mobileFixedBarVisible && PDP_MOBILE_FIXED_BAR_HIDDEN_CLASS,
        )}
        style={{ paddingBottom: 'max(12px, env(safe-area-inset-bottom))' }}
        aria-hidden={!mobileFixedBarVisible}
      >
        {selectedSku ? (
          <p className={PDP_MOBILE_FIXED_BAR_VARIANT_CLASS}>
            Đã chọn: {variationLabel || selectedSku.sku_code}
          </p>
        ) : null}
        <PdpAddToCartBarRow
          quantity={quantity}
          onDecrease={() => setQuantity((q) => Math.max(1, q - 1))}
          onIncrease={() => setQuantity((q) => Math.min(99, q + 1))}
          onAdd={handleAddToCart}
          disabled={!selectedSku || isAdding}
          isAdding={isAdding}
          addedFeedback={addedFeedback}
        />
      </div>

      {mobileFixedBarVisible ? (
        <div className={PDP_MOBILE_FIXED_BAR_SPACER_CLASS} aria-hidden />
      ) : null}
    </>
  );
}
