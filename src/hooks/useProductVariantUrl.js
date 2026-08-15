'use client';

import { useCallback, useEffect, useState } from 'react';
import { usePathname } from 'next/navigation';
import { isOptionAvailable } from '@/lib/products/productSku';
import {
  buildVariantQueryString,
  parseVariantTierFromSearchParams,
  tierIdxEqual,
} from '@/lib/products/productVariantUrl';

/**
 * Cập nhật query biến thể trên URL mà không kích hoạt RSC refetch (App Router).
 * `router.replace` luôn fetch lại Server Component — dùng History API thay thế.
 *
 * @param {string} pathname
 * @param {string} nextQs
 */
function replaceUrlQueryWithoutNavigation(pathname, nextQs) {
  if (typeof window === 'undefined') return;

  const href = nextQs ? `${pathname}?${nextQs}` : pathname;
  const currentHref = `${window.location.pathname}${window.location.search}`;

  if (href === currentHref) return;

  window.history.replaceState(window.history.state, '', href);
}

function readTierFromWindowSearch(variations, defaultTierIdx, skus, resolveValidTier) {
  if (typeof window === 'undefined') {
    return defaultTierIdx;
  }

  const params = new URLSearchParams(window.location.search);
  const { tierIdx, hasUrlSelection } = parseVariantTierFromSearchParams(
    variations,
    params,
    defaultTierIdx,
  );

  if (!hasUrlSelection) return defaultTierIdx;
  return resolveValidTier(tierIdx);
}

/**
 * State biến thể + đồng bộ URL query (client-only, không refetch server).
 * Không dùng useSearchParams — tránh Suspense fallback che SSR PDP trên reload.
 *
 * @param {{
 *   variations: import('@/lib/api/product').ProductVariation[],
 *   skus: import('@/lib/api/product').ProductSku[],
 *   defaultTierIdx: number[],
 * }} options
 */
export function useProductVariantUrl({ variations, skus, defaultTierIdx }) {
  const pathname = usePathname();

  const resolveValidTier = useCallback((tierIdx) => {
    const allValid = variations.every((_, varIdx) =>
      isOptionAvailable(skus, tierIdx, varIdx, tierIdx[varIdx]),
    );
    return allValid ? tierIdx : defaultTierIdx;
  }, [skus, variations, defaultTierIdx]);

  const [selectedTierIdx, setSelectedTierIdx] = useState(defaultTierIdx);

  const applyUrlTier = useCallback(() => {
    const target = readTierFromWindowSearch(
      variations,
      defaultTierIdx,
      skus,
      resolveValidTier,
    );
    setSelectedTierIdx((prev) => (tierIdxEqual(prev, target) ? prev : target));
  }, [variations, defaultTierIdx, skus, resolveValidTier]);

  /** Mount + back/forward — đọc query từ window (replaceState không cập nhật useSearchParams) */
  useEffect(() => {
    applyUrlTier();

    const onPopState = () => {
      applyUrlTier();
    };

    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, [applyUrlTier]);

  const syncUrl = useCallback((tierIdx) => {
    const nextQs = buildVariantQueryString(variations, tierIdx);
    const currentQs = typeof window !== 'undefined'
      ? window.location.search.replace(/^\?/, '')
      : '';

    if (nextQs === currentQs) return;

    replaceUrlQueryWithoutNavigation(pathname, nextQs);
  }, [variations, pathname]);

  const selectOption = useCallback((varIdx, optIdx) => {
    setSelectedTierIdx((prev) => {
      const next = variations.map((_, i) => prev[i] ?? 0);
      next[varIdx] = optIdx;
      if (tierIdxEqual(prev, next)) return prev;
      queueMicrotask(() => syncUrl(next));
      return next;
    });
  }, [variations, syncUrl]);

  return { selectedTierIdx, selectOption };
}
