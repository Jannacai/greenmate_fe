'use server';

import { z } from 'zod';
import { searchProducts } from '@/lib/api/product';

const searchSchema = z.object({
  q: z.string().trim().min(1).max(120),
});

/**
 * Tìm kiếm sản phẩm — gọi từ client modal (debounce), không expose API_KEY.
 *
 * @param {string} query
 * @returns {Promise<{ items: import('@/lib/api/product').Product[], error?: string }>}
 */
export async function searchProductsAction(query) {
  const parsed = searchSchema.safeParse({ q: query });
  if (!parsed.success) {
    return { items: [], error: 'Từ khóa không hợp lệ' };
  }

  try {
    const items = await searchProducts(parsed.data.q);
    return { items };
  } catch {
    return { items: [], error: 'Không thể tìm kiếm, thử lại sau' };
  }
}
