'use client';

import Image from 'next/image';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  useSyncExternalStore,
  useTransition,
} from 'react';
import { createPortal } from 'react-dom';
import { searchProductsAction } from '@/lib/actions/search';
import { useOverflowScroll } from '@/hooks/useOverflowScroll';
import { buildProductDetailHref } from '@/lib/products/productUrls';
import { resolveProductCardPricing } from '@/lib/products/productPricing';
import { PRODUCT_CARD_DISCOUNT_PCT_CLASS } from '@/lib/products/variationDisplay';
import { buildSearchSuggestionKeywords } from '@/lib/search/suggestKeywords';
import { SEARCH_POPULAR_KEYWORDS } from '@/lib/search/popularKeywords';
import { readRecentlyViewed } from '@/lib/search/recentlyViewed';
import { unlockBodyScroll } from '@/lib/shared/bodyScrollLock';
import { cn } from '@/lib/utils';
import {
  SEARCH_MODAL_BACKDROP_CLASS,
  SEARCH_MODAL_BODY_CLASS,
  SEARCH_MODAL_CLOSE_BTN_CLASS,
  SEARCH_MODAL_DIVIDER_CLASS,
  SEARCH_MODAL_EMPTY_RECENT_CLASS,
  SEARCH_MODAL_INPUT_CLASS,
  SEARCH_MODAL_INPUT_WRAP_CLASS,
  SEARCH_MODAL_KEYWORD_CHIP_CLASS,
  SEARCH_MODAL_KEYWORDS_ROW_CLASS,
  SEARCH_MODAL_PANEL_CLASS,
  SEARCH_MODAL_PRODUCTS_SCROLL_BASE_CLASS,
  SEARCH_MODAL_RECENT_CARD_CLASS,
  SEARCH_MODAL_RECENT_GRID_CLASS,
  SEARCH_MODAL_RECENT_IMAGE_CLASS,
  SEARCH_MODAL_RECENT_IMAGE_SIZES,
  SEARCH_MODAL_RECENT_TITLE_CLASS,
  SEARCH_MODAL_RESULT_CARD_CLASS,
  SEARCH_MODAL_RESULT_CODE_CLASS,
  SEARCH_MODAL_RESULT_GRID_CLASS,
  SEARCH_MODAL_RESULT_IMAGE_CLASS,
  SEARCH_MODAL_RESULT_IMAGE_SIZES,
  SEARCH_MODAL_RESULT_NAME_CLASS,
  SEARCH_MODAL_RESULT_ORIGINAL_PRICE_CLASS,
  SEARCH_MODAL_RESULT_PRICE_CLASS,
  SEARCH_MODAL_RESULTS_SECTION_CLASS,
  SEARCH_MODAL_ROOT_CLASS,
  SEARCH_MODAL_SECTION_TITLE_CLASS,
  SEARCH_MODAL_STATIC_HEADER_CLASS,
  SEARCH_MODAL_STACK_CLASS,
  SEARCH_MODAL_TOP_BAR_CLASS,
  SEARCH_MODAL_TOP_BAR_INNER_CLASS,
  SEARCH_MODAL_VIEW_ALL_BTN_CLASS,
} from '@/lib/shared/breakpoints';
import { useSearchUiStore } from '@/stores/useSearchUiStore';

const DEBOUNCE_MS = 300;
const MIN_QUERY_LEN = 2;
/** Số SP preview trong modal — Coolmate hiện 4; đủ trên /tim-kiem */
const SEARCH_PREVIEW_LIMIT = 4;
/** Khớp duration đóng trong globals.css (panel + top bar) */
const SEARCH_CLOSE_RESET_MS = 400;

function subscribeNoop() {
  return () => {};
}

function useClientMounted() {
  return useSyncExternalStore(subscribeNoop, () => true, () => false);
}

function IconSearch({ size = 20 }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <circle cx="11" cy="11" r="8" />
      <line x1="21" y1="21" x2="16.65" y2="16.65" />
    </svg>
  );
}

function IconClose() {
  return (
    <svg
      width="20"
      height="20"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      aria-hidden="true"
    >
      <line x1="18" y1="6" x2="6" y2="18" />
      <line x1="6" y1="6" x2="18" y2="18" />
    </svg>
  );
}

/**
 * @param {{ product: import('@/lib/search/recentlyViewed').RecentlyViewedProduct, onNavigate: () => void }} props
 */
function RecentProductCard({ product, onNavigate }) {
  const href = buildProductDetailHref(product);

  return (
    <Link
      href={href}
      onClick={onNavigate}
      className={SEARCH_MODAL_RECENT_CARD_CLASS}
    >
      <div className={SEARCH_MODAL_RECENT_IMAGE_CLASS}>
        {product.product_thumb ? (
          <Image
            src={product.product_thumb}
            alt={product.product_name}
            fill
            sizes={SEARCH_MODAL_RECENT_IMAGE_SIZES}
            quality={85}
            className="object-cover"
          />
        ) : (
          <div className="absolute inset-0 bg-gray-200" aria-hidden="true" />
        )}
      </div>
      <p className={SEARCH_MODAL_RECENT_TITLE_CLASS}>{product.product_name}</p>
    </Link>
  );
}

function formatPrice(value) {
  return value != null ? `${Number(value).toLocaleString('vi-VN')}đ` : '—';
}

function getDefaultSku(product) {
  return product.product_skus?.find((sku) => sku.is_default) ?? product.product_skus?.[0];
}

/**
 * @param {{ product: import('@/lib/api/product').Product, onNavigate: () => void }} props
 */
function SearchResultCard({ product, onNavigate }) {
  const href = buildProductDetailHref(product);
  const defaultSku = getDefaultSku(product);
  const image = defaultSku?.sku_images?.[0] ?? product.product_thumb;
  const { displayPrice, displaySale, discountPct } = resolveProductCardPricing(defaultSku, {
    product_price_min: product.product_price_min,
    has_discount: product.has_discount,
    product_discount_percentage: product.product_discount_percentage,
  });
  const hasSale = displaySale != null;
  const displayCode = product.product_code?.trim?.() || '';

  return (
    <Link
      href={href}
      onClick={onNavigate}
      className={SEARCH_MODAL_RESULT_CARD_CLASS}
    >
      <div className={SEARCH_MODAL_RESULT_IMAGE_CLASS}>
        {image ? (
          <Image
            src={image}
            alt={product.product_name}
            fill
            sizes={SEARCH_MODAL_RESULT_IMAGE_SIZES}
            quality={85}
            className="object-cover"
          />
        ) : (
          <div className="absolute inset-0 bg-gray-200" aria-hidden="true" />
        )}
      </div>
      <p className={SEARCH_MODAL_RESULT_NAME_CLASS}>{product.product_name}</p>
      {displayCode ? (
        <p className={SEARCH_MODAL_RESULT_CODE_CLASS}>{displayCode}</p>
      ) : null}
      {hasSale ? (
        <div className="mt-1 flex min-w-0 flex-wrap items-center gap-1">
          <span className={SEARCH_MODAL_RESULT_PRICE_CLASS}>
            {formatPrice(displaySale)}
          </span>
          {discountPct > 0 ? (
            <span className={PRODUCT_CARD_DISCOUNT_PCT_CLASS}>
              -{discountPct}%
            </span>
          ) : null}
          <span className={SEARCH_MODAL_RESULT_ORIGINAL_PRICE_CLASS}>
            {formatPrice(displayPrice)}
          </span>
        </div>
      ) : (
        <p className={SEARCH_MODAL_RESULT_PRICE_CLASS}>
          {formatPrice(displayPrice)}
        </p>
      )}
    </Link>
  );
}

/**
 * Modal tìm kiếm Coolmate — từ khóa nổi bật + SP đã xem + gợi ý khi gõ.
 */
export default function SearchModal() {
  const mounted = useClientMounted();
  const router = useRouter();
  const inputRef = useRef(null);
  const productsScrollRef = useRef(null);
  const isOpenRef = useRef(false);

  const isOpen = useSearchUiStore((s) => s.isOpen);
  const closeSearch = useSearchUiStore((s) => s.closeSearch);

  /** Giữ DOM trong lúc animate đóng · unmount sau → không hiện khi reload */
  const [isVisible, setIsVisible] = useState(false);
  /** Double RAF — mount với data-open=false trước, rồi mới animate mở */
  const [enterReady, setEnterReady] = useState(false);

  const [query, setQuery] = useState('');
  const [recentItems, setRecentItems] = useState([]);
  const [results, setResults] = useState([]);
  const [searchError, setSearchError] = useState(null);
  const [isPending, startTransition] = useTransition();

  const trimmedQuery = query.trim();
  const showResults = trimmedQuery.length >= MIN_QUERY_LEN;
  const showEmptyState = !showResults;
  const suggestionKeywords = showResults
    ? buildSearchSuggestionKeywords(trimmedQuery)
    : [];
  const previewResults = results.slice(0, SEARCH_PREVIEW_LIMIT);
  const productsScrollable = useOverflowScroll(productsScrollRef, [
    isOpen,
    enterReady,
    showEmptyState,
    results.length,
    recentItems.length,
    isPending,
    searchError,
    trimmedQuery,
  ]);
  const productsScrollClassName = cn(
    SEARCH_MODAL_PRODUCTS_SCROLL_BASE_CLASS,
    productsScrollable ? 'overflow-y-auto' : 'overflow-hidden',
  );

  useEffect(() => {
    if (isOpen) {
      setIsVisible(true);
      return undefined;
    }

    const timer = window.setTimeout(() => {
      setIsVisible(false);
    }, SEARCH_CLOSE_RESET_MS);

    return () => window.clearTimeout(timer);
  }, [isOpen]);

  useEffect(() => {
    if (!isVisible) {
      setEnterReady(false);
      return undefined;
    }
    if (!isOpen) return undefined;

    let raf2 = 0;
    const raf1 = window.requestAnimationFrame(() => {
      raf2 = window.requestAnimationFrame(() => {
        setEnterReady(true);
      });
    });

    return () => {
      window.cancelAnimationFrame(raf1);
      if (raf2) window.cancelAnimationFrame(raf2);
    };
  }, [isVisible, isOpen]);

  const isPresented = isOpen && enterReady;

  useEffect(() => {
    isOpenRef.current = isOpen;
  }, [isOpen]);

  const handleClose = useCallback(() => {
    closeSearch();
  }, [closeSearch]);

  const handleNavigate = useCallback(() => {
    closeSearch();
  }, [closeSearch]);

  const runSearch = useCallback((value) => {
    const q = value.trim();
    if (q.length < MIN_QUERY_LEN) {
      setResults([]);
      setSearchError(null);
      return;
    }

    startTransition(async () => {
      const { items, error } = await searchProductsAction(q);
      if (!isOpenRef.current) return;
      setResults(items);
      setSearchError(error ?? null);
    });
  }, []);

  useEffect(() => {
    if (!isOpen || !enterReady) return undefined;

    setRecentItems(readRecentlyViewed());

    let raf2 = 0;
    const raf1 = window.requestAnimationFrame(() => {
      raf2 = window.requestAnimationFrame(() => {
        inputRef.current?.focus({ preventScroll: true });
      });
    });

    const onKeyDown = (event) => {
      if (event.key === 'Escape') handleClose();
    };
    window.addEventListener('keydown', onKeyDown);

    return () => {
      window.cancelAnimationFrame(raf1);
      if (raf2) window.cancelAnimationFrame(raf2);
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [enterReady, handleClose, isOpen]);

  useEffect(() => {
    if (isOpen) return undefined;

    const timer = window.setTimeout(() => {
      setQuery('');
      setResults([]);
      setSearchError(null);
    }, SEARCH_CLOSE_RESET_MS);

    return () => window.clearTimeout(timer);
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) return undefined;
    if (trimmedQuery.length < MIN_QUERY_LEN) {
      setResults([]);
      setSearchError(null);
      return undefined;
    }

    const timer = window.setTimeout(() => {
      runSearch(trimmedQuery);
    }, DEBOUNCE_MS);

    return () => window.clearTimeout(timer);
  }, [isOpen, runSearch, trimmedQuery]);

  useLayoutEffect(() => {
    if (isOpen) return undefined;
    unlockBodyScroll();
    return undefined;
  }, [isOpen]);

  const handleSubmit = (event) => {
    event.preventDefault();
    const q = trimmedQuery;
    if (!q) return;
    closeSearch();
    router.push(`/tim-kiem?q=${encodeURIComponent(q)}`);
  };

  const handleKeywordClick = (keyword) => {
    setQuery(keyword);
    runSearch(keyword);
  };

  const handleViewAll = () => {
    const q = trimmedQuery;
    if (!q) return;
    closeSearch();
    router.push(`/tim-kiem?q=${encodeURIComponent(q)}`);
  };

  if (!mounted || !isVisible) return null;

  return createPortal(
    <div
      data-open={isPresented ? 'true' : 'false'}
      aria-hidden={!isOpen}
      className={SEARCH_MODAL_ROOT_CLASS}
    >
      <button
        type="button"
        aria-label="Đóng tìm kiếm"
        tabIndex={isOpen ? 0 : -1}
        className={SEARCH_MODAL_BACKDROP_CLASS}
        onClick={handleClose}
      />

      <form
        onSubmit={handleSubmit}
        className={SEARCH_MODAL_TOP_BAR_CLASS}
        onClick={(event) => event.stopPropagation()}
      >
        <div className={SEARCH_MODAL_TOP_BAR_INNER_CLASS}>
          <div className={SEARCH_MODAL_INPUT_WRAP_CLASS}>
            <span className="pointer-events-none absolute left-4 top-1/2 z-10 -translate-y-1/2 text-gray-400">
              <IconSearch size={20} />
            </span>
            <input
              ref={inputRef}
              type="search"
              name="q"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Tìm kiếm..."
              aria-label="Tìm kiếm sản phẩm"
              tabIndex={isOpen ? 0 : -1}
              autoComplete="off"
              className={SEARCH_MODAL_INPUT_CLASS}
            />
          </div>
          <button
            type="button"
            onClick={handleClose}
            aria-label="Đóng"
            tabIndex={isOpen ? 0 : -1}
            className={SEARCH_MODAL_CLOSE_BTN_CLASS}
          >
            <IconClose />
          </button>
        </div>
      </form>

      <div
        role="dialog"
        aria-modal="true"
        aria-label="Gợi ý tìm kiếm"
        className={SEARCH_MODAL_STACK_CLASS}
      >
        <div className={SEARCH_MODAL_PANEL_CLASS}>
          <div className={SEARCH_MODAL_BODY_CLASS}>
            {showEmptyState ? (
              <>
                <div className={SEARCH_MODAL_STATIC_HEADER_CLASS}>
                  <section aria-label="Từ khóa nổi bật">
                    <h2 className={SEARCH_MODAL_SECTION_TITLE_CLASS}>
                      Từ khóa nổi bật ngày hôm nay
                    </h2>
                    <div className={SEARCH_MODAL_KEYWORDS_ROW_CLASS}>
                      {SEARCH_POPULAR_KEYWORDS.map((keyword) => (
                        <button
                          key={keyword}
                          type="button"
                          onClick={() => handleKeywordClick(keyword)}
                          className={SEARCH_MODAL_KEYWORD_CHIP_CLASS}
                        >
                          {keyword}
                        </button>
                      ))}
                    </div>
                  </section>

                  <div className={SEARCH_MODAL_DIVIDER_CLASS} role="separator" />
                  <h2 className={SEARCH_MODAL_SECTION_TITLE_CLASS}>
                    Sản phẩm đã xem gần đây
                  </h2>
                </div>

                <div ref={productsScrollRef} className={productsScrollClassName}>
                  {recentItems.length > 0 ? (
                    <div className={SEARCH_MODAL_RECENT_GRID_CLASS}>
                      {recentItems.map((product) => (
                        <RecentProductCard
                          key={product._id}
                          product={product}
                          onNavigate={handleNavigate}
                        />
                      ))}
                    </div>
                  ) : (
                    <p className={SEARCH_MODAL_EMPTY_RECENT_CLASS}>
                      Chưa có sản phẩm nào. Xem chi tiết sản phẩm để hiện tại đây.
                    </p>
                  )}
                </div>
              </>
            ) : (
              <>
                <div className={SEARCH_MODAL_STATIC_HEADER_CLASS}>
                  {suggestionKeywords.length > 0 ? (
                    <section aria-label="Gợi ý tìm kiếm">
                      <h2 className={SEARCH_MODAL_SECTION_TITLE_CLASS}>
                        Gợi ý tìm kiếm
                      </h2>
                      <div className={SEARCH_MODAL_KEYWORDS_ROW_CLASS}>
                        {suggestionKeywords.map((keyword) => (
                          <button
                            key={keyword}
                            type="button"
                            onClick={() => handleKeywordClick(keyword)}
                            className={SEARCH_MODAL_KEYWORD_CHIP_CLASS}
                          >
                            {keyword}
                          </button>
                        ))}
                      </div>
                    </section>
                  ) : null}

                  <div className={SEARCH_MODAL_DIVIDER_CLASS} role="separator" />
                  <h2 className={SEARCH_MODAL_SECTION_TITLE_CLASS}>
                    Kết quả tìm kiếm
                  </h2>
                </div>

                <div ref={productsScrollRef} className={productsScrollClassName}>
                  <section
                    aria-label="Kết quả tìm kiếm"
                    className={SEARCH_MODAL_RESULTS_SECTION_CLASS}
                  >
                    {isPending ? (
                      <p className="text-sm text-gray-500">Đang tìm…</p>
                    ) : searchError ? (
                      <p className="text-sm text-gray-500">{searchError}</p>
                    ) : results.length === 0 ? (
                      <p className="text-sm text-gray-500">
                        Không tìm thấy sản phẩm phù hợp.
                      </p>
                    ) : (
                      <div className={SEARCH_MODAL_RESULT_GRID_CLASS}>
                        {previewResults.map((product) => (
                          <SearchResultCard
                            key={product._id}
                            product={product}
                            onNavigate={handleNavigate}
                          />
                        ))}
                      </div>
                    )}
                  </section>

                  {results.length > 0 && !isPending && !searchError ? (
                    <button
                      type="button"
                      onClick={handleViewAll}
                      className={SEARCH_MODAL_VIEW_ALL_BTN_CLASS}
                    >
                      Xem tất cả
                    </button>
                  ) : null}
                </div>
              </>
            )}
          </div>
        </div>
      </div>
    </div>,
    document.body,
  );
}
