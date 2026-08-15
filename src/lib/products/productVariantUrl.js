/**
 * Query URL cho biến thể PDP — kiểu Coolmate (?kich-co=250&chat-lieu=nhua).
 * Chỉ dùng phía client; không refetch server.
 */

/**
 * Slugify token tiếng Việt cho query key/value.
 * @param {string} text
 */
export function slugifyVariantToken(text) {
  if (text == null || text === '') return '';
  return String(text)
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/gi, 'd')
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

/**
 * @param {import('@/lib/api/product').ProductVariation[]} variations
 * @param {number[]} tierIdx
 * @returns {string}
 */
export function buildVariantQueryString(variations, tierIdx) {
  if (!variations?.length) return '';

  const params = new URLSearchParams();
  variations.forEach((variation, varIdx) => {
    const key = slugifyVariantToken(variation.name);
    const option = variation.options?.[tierIdx[varIdx]];
    if (!key || option == null || option === '') return;
    params.set(key, slugifyVariantToken(option));
  });

  return params.toString();
}

/**
 * Đọc tier index từ URLSearchParams.
 * @param {import('@/lib/api/product').ProductVariation[]} variations
 * @param {URLSearchParams | null | undefined} searchParams
 * @param {number[]} fallbackTierIdx
 * @returns {{ tierIdx: number[], hasUrlSelection: boolean }}
 */
export function parseVariantTierFromSearchParams(variations, searchParams, fallbackTierIdx) {
  const fallback = [...fallbackTierIdx];

  if (!variations?.length || !searchParams) {
    return { tierIdx: fallback, hasUrlSelection: false };
  }

  const next = [...fallback];
  let hasUrlSelection = false;

  variations.forEach((variation, varIdx) => {
    const key = slugifyVariantToken(variation.name);
    const raw = searchParams.get(key);
    if (!raw) return;

    const optIdx = variation.options?.findIndex(
      (opt) => slugifyVariantToken(opt) === raw,
    );

    if (optIdx >= 0) {
      next[varIdx] = optIdx;
      hasUrlSelection = true;
    }
  });

  return { tierIdx: next, hasUrlSelection };
}

/**
 * @param {number[]} a
 * @param {number[]} b
 */
export function tierIdxEqual(a, b) {
  if (a.length !== b.length) return false;
  return a.every((v, i) => v === b[i]);
}
