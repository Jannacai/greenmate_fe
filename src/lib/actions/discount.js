'use server';

import { z } from 'zod';
import { getPublicActiveVouchers } from '@/lib/api/discount';

const fetchVouchersSchema = z.object({
  shopId: z.string().min(1),
  limit: z.coerce.number().int().min(1).max(30).optional(),
});

/**
 * Tải phiếu voucher đang kích hoạt cho block giỏ hàng.
 *
 * @param {string} shopId
 * @param {{ limit?: number }} [params]
 */
export async function fetchActiveCartVouchersAction(shopId, params = {}) {
  const parsed = fetchVouchersSchema.safeParse({ shopId, ...params });
  if (!parsed.success) {
    return { items: [] };
  }

  try {
    const items = await getPublicActiveVouchers(parsed.data.shopId, {
      limit: parsed.data.limit,
    });
    return { items };
  } catch {
    return { items: [] };
  }
}
