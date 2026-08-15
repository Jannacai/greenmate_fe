'use server';

import { z } from 'zod';
import {
  createUserAddress,
  deleteUserAddress,
  getDefaultUserAddress,
  getUserAddresses,
  setDefaultUserAddress,
  updateUserAddress,
} from '@/lib/api/address';
import { getMyProfile } from '@/lib/api/profile';
import { mapAddressToCheckoutForm } from '@/lib/mappers/address';
import { requireUserSession } from '@/lib/auth/requireUserSession';
import { mapActionAuthError } from '@/lib/auth/sessionInvalid';

const addressFormSchema = z.object({
  label: z.string().max(50).optional(),
  salutation: z.enum(['anh', 'chi']),
  fullName: z.string().min(2),
  phone: z.string().regex(/^0\d{9,10}$/),
  email: z.string().email(),
  address: z.string().min(5),
  province: z.string().min(1),
  isDefault: z.boolean().optional(),
});

/**
 * @returns {Promise<{ items: import('@/lib/mappers/address').UserAddressItem[] } | { error: string }>}
 */
export async function listUserAddressesAction() {
  try {
    await requireUserSession();
    const items = await getUserAddresses();
    return { items };
  } catch (err) {
    const mapped = mapActionAuthError(err);
    if (mapped) return mapped;
    return { error: 'Không thể tải danh sách địa chỉ' };
  }
}

/**
 * @returns {Promise<{ item: import('@/lib/mappers/address').UserAddressItem | null, form?: object } | { error: string }>}
 */
export async function fetchDefaultAddressAction() {
  try {
    await requireUserSession();
    const item = await getDefaultUserAddress();
    if (!item) {
      return { item: null };
    }
    return {
      item,
      form: mapAddressToCheckoutForm(item),
    };
  } catch (err) {
    const mapped = mapActionAuthError(err);
    if (mapped) return mapped;
    return { error: 'Không thể tải địa chỉ mặc định' };
  }
}

export async function getCheckoutContactDefaultsAction() {
  try {
    await requireUserSession();
    const profile = await getMyProfile();
    return {
      contact: {
        email: profile?.email ?? '',
        fullName: profile?.name ?? '',
        phone: profile?.phone ?? '',
      },
    };
  } catch (err) {
    const mapped = mapActionAuthError(err);
    if (mapped) return mapped;
    return { contact: { email: '', fullName: '', phone: '' } };
  }
}

/**
 * @param {Record<string, unknown>} payload
 */
export async function createUserAddressAction(payload) {
  try {
    await requireUserSession();
    const parsed = addressFormSchema.safeParse(payload);
    if (!parsed.success) {
      return { error: 'Dữ liệu địa chỉ không hợp lệ' };
    }
    const item = await createUserAddress(parsed.data);
    return { success: true, item };
  } catch (err) {
    const mapped = mapActionAuthError(err);
    if (mapped) return mapped;
    return { error: 'Không thể thêm địa chỉ' };
  }
}

/**
 * @param {string} id
 * @param {Record<string, unknown>} payload
 */
export async function updateUserAddressAction(id, payload) {
  try {
    await requireUserSession();
    const parsed = addressFormSchema.safeParse(payload);
    if (!parsed.success) {
      return { error: 'Dữ liệu địa chỉ không hợp lệ' };
    }
    const item = await updateUserAddress(id, parsed.data);
    return { success: true, item };
  } catch (err) {
    const mapped = mapActionAuthError(err);
    if (mapped) return mapped;
    return { error: 'Không thể cập nhật địa chỉ' };
  }
}

/**
 * @param {string} id
 */
export async function deleteUserAddressAction(id) {
  try {
    await requireUserSession();
    await deleteUserAddress(id);
    return { success: true };
  } catch (err) {
    const mapped = mapActionAuthError(err);
    if (mapped) return mapped;
    return { error: 'Không thể xóa địa chỉ' };
  }
}

/**
 * @param {string} id
 */
export async function setDefaultUserAddressAction(id) {
  try {
    await requireUserSession();
    const item = await setDefaultUserAddress(id);
    return { success: true, item };
  } catch (err) {
    const mapped = mapActionAuthError(err);
    if (mapped) return mapped;
    return { error: 'Không thể đặt địa chỉ mặc định' };
  }
}
