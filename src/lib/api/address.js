/**
 * User shipping addresses — GET/POST /profile/addresses (auth).
 */

import { apiDelete, apiGet, apiPatch, apiPost } from '@/lib/api/client';
import { mapUserAddress, mapUserAddressList } from '@/lib/mappers/address';
import { unwrapDetailResponse } from '@/lib/shared/response';

/**
 * @returns {Promise<import('@/lib/mappers/address').UserAddressItem[]>}
 */
export async function getUserAddresses() {
  const raw = await apiGet('/profile/addresses', { cache: 'no-store' });
  const data = unwrapDetailResponse(raw) ?? raw?.metadata ?? raw;
  return mapUserAddressList(data?.items ?? []);
}

/**
 * @returns {Promise<import('@/lib/mappers/address').UserAddressItem | null>}
 */
export async function getDefaultUserAddress() {
  const raw = await apiGet('/profile/addresses/default', { cache: 'no-store' });
  const data = unwrapDetailResponse(raw) ?? raw?.metadata ?? raw;
  return mapUserAddress(data?.item ?? null);
}

/**
 * @param {Record<string, unknown>} payload
 */
export async function createUserAddress(payload) {
  const raw = await apiPost('/profile/addresses', payload);
  const data = unwrapDetailResponse(raw) ?? raw?.metadata ?? raw;
  return mapUserAddress(data?.item ?? null);
}

/**
 * @param {string} id
 * @param {Record<string, unknown>} payload
 */
export async function updateUserAddress(id, payload) {
  const raw = await apiPatch(`/profile/addresses/${id}`, payload);
  const data = unwrapDetailResponse(raw) ?? raw?.metadata ?? raw;
  return mapUserAddress(data?.item ?? null);
}

/**
 * @param {string} id
 */
export async function deleteUserAddress(id) {
  await apiDelete(`/profile/addresses/${id}`);
}

/**
 * @param {string} id
 */
export async function setDefaultUserAddress(id) {
  const raw = await apiPatch(`/profile/addresses/${id}/default`, {});
  const data = unwrapDetailResponse(raw) ?? raw?.metadata ?? raw;
  return mapUserAddress(data?.item ?? null);
}
