/**
 * Profile API storefront — GET /profile/view (user đã login).
 */

import { cache } from 'react';
import { apiGet } from '@/lib/api/client';
import { mapProfileForAccount } from '@/lib/mappers/profile';

/**
 * @returns {Promise<ReturnType<typeof mapProfileForAccount>>}
 */
export const getMyProfile = cache(async () => {
  const raw = await apiGet('/profile/view', { cache: 'no-store' });
  return mapProfileForAccount(raw?.metadata ?? raw);
});
