import { SEARCH_POPULAR_KEYWORDS } from '@/lib/search/popularKeywords';

/**
 * Gợi ý từ khóa khi đang gõ — ưu tiên từ khóa hiện tại + pool marketing khớp partial.
 *
 * @param {string} query
 * @param {number} [max]
 * @returns {string[]}
 */
export function buildSearchSuggestionKeywords(query, max = 6) {
  const trimmed = String(query ?? '').trim();
  if (!trimmed) return [];

  const qLower = trimmed.toLowerCase();
  const fromPool = SEARCH_POPULAR_KEYWORDS.filter((keyword) => {
    const k = keyword.toLowerCase();
    return k.includes(qLower) || qLower.includes(k);
  });

  const suggestions = [trimmed];
  for (const item of fromPool) {
    if (item.toLowerCase() !== qLower) {
      suggestions.push(item);
    }
  }

  return [...new Set(suggestions)].slice(0, max);
}
