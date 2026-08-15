/**
 * Product API — catalog storefront.
 *
 * Public (chỉ x-api-key):
 *   GET /product?limit=&page=&product_type=
 *   GET /product/:product_id
 */

import { cacheLife, cacheTag } from 'next/cache';
import { apiGetPublic } from '@/lib/api/client';
import { mapProductDetail, mapProductForCard } from '@/lib/mappers/product';
import { STOREFRONT_LIST_LIMIT } from '@/lib/shared/listPagination';
import { normalizeListResponse, unwrapDetailResponse } from '@/lib/shared/response';

/**
 * @param {Record<string, string | number | undefined>} params
 */
function buildProductQuery(params = {}) {
  const qs = new URLSearchParams();
  for (const [key, value] of Object.entries(params)) {
    if (value !== undefined && value !== null && value !== '') {
      qs.set(key, String(value));
    }
  }
  return qs.toString();
}

/**
 * @param {{ type?: string, limit?: number, page?: number }} [params]
 * @returns {Promise<import('@/lib/api/product').Product[]>}
 */
export async function getPublishedProducts(params = {}) {
  'use cache';
  cacheLife('hours');
  cacheTag('products');
  if (params.type) cacheTag(`products:${params.type}`);
  if (params.categorySlug) cacheTag(`products:cat:${params.categorySlug}`);
  if (params.badgeType) cacheTag(`products:${params.type ?? 'all'}:badge:${params.badgeType}`);

  const limit = params.limit ?? STOREFRONT_LIST_LIMIT;
  const page = params.page ?? 1;

  const query = buildProductQuery({
    limit,
    page,
    sort: params.sort ?? 'ctime',
    ...(params.type ? { product_type: params.type } : {}),
    ...(params.categorySlug ? { category_slug: params.categorySlug } : {}),
    ...(params.categoryId ? { category_id: params.categoryId } : {}),
    ...(params.badgeType ? { badge_type: params.badgeType } : {}),
  });

  const raw = await apiGetPublic(`/product?${query}`, {
    revalidate: 3600,
    tags: [
      'products',
      ...(params.type ? [`products:${params.type}`] : []),
      ...(params.categorySlug ? [`products:cat:${params.categorySlug}`] : []),
    ],
  });

  const { items } = normalizeListResponse(raw);
  return items.map(mapProductForCard);
}

/**
 * PLP danh mục cấp 2 — filter theo slug (có thể kèm product_type để cache tag rõ hơn).
 *
 * @param {{ categorySlug: string, type?: string, limit?: number, page?: number }} params
 */
export async function getProductsByCategory(params) {
  return getPublishedProducts({
    type: params.type,
    categorySlug: params.categorySlug,
    limit: params.limit,
    page: params.page,
  });
}

/**
 * Sản phẩm theo badge trong danh mục cấp 1 (product_type).
 *
 * @param {{
 *   type: 'dryseed' | 'milkseed' | 'combo',
 *   badgeType: 'new' | 'hot',
 *   sort?: 'ctime' | 'sold',
 *   limit?: number,
 *   page?: number,
 * }} params
 */
export async function getProductsByBadgeForCategory(params) {
  const sort = params.sort ?? (params.badgeType === 'hot' ? 'sold' : 'ctime');
  return getPublishedProducts({
    type: params.type,
    badgeType: params.badgeType,
    sort,
    limit: params.limit,
    page: params.page,
  });
}

/**
 * @param {{ limit?: number }} [params]
 * @returns {Promise<import('@/lib/api/product').Product[]>}
 */
export async function getHatProducts(params = {}) {
  return getPublishedProducts({ ...params, type: 'dryseed' });
}

/**
 * @param {{ limit?: number }} [params]
 * @returns {Promise<import('@/lib/api/product').Product[]>}
 */
export async function getSuaProducts(params = {}) {
  return getPublishedProducts({ ...params, type: 'milkseed' });
}

/**
 * Chi tiết theo MongoDB _id — public GET /product/:id
 * @param {string} productId
 * @returns {Promise<import('@/lib/api/product').Product | null>}
 */
export async function getProductById(productId) {
  'use cache';
  cacheLife('hours');
  cacheTag('products');
  cacheTag(`product:id:${productId}`);

  if (!productId) return null;

  const raw = await apiGetPublic(`/product/${productId}`, {
    revalidate: 3600,
    tags: ['products', `product:id:${productId}`],
  });

  return mapProductDetail(unwrapDetailResponse(raw));
}

/**
 * Chi tiết SP không cache — dùng đồng bộ giá giỏ (voucher đổi sau khi thêm).
 * @param {string} productId
 * @returns {Promise<import('@/lib/api/product').Product | null>}
 */
export async function getProductLiveForCart(productId) {
  if (!productId) return null;

  const raw = await apiGetPublic(`/product/${productId}`, {
    cache: 'no-store',
  });

  return mapProductDetail(unwrapDetailResponse(raw));
}

/**
 * Meta redirect PDP — dùng cache catalog (cùng tag với getProductBySlug).
 * Giữ cho route khác cần chỉ slug + category; trang `/san-pham/[slug]` gọi getProductBySlug trực tiếp.
 *
 * @param {string} slug
 * @returns {Promise<{ product_slug: string, product_category_slug: string } | null>}
 */
export async function getProductRedirectMeta(slug) {
  const product = await getProductBySlug(slug);
  if (!product) return null;
  return {
    product_slug: product.product_slug || slug,
    product_category_slug: product.product_category_slug ?? '',
  };
}

/**
 * PDP theo slug — GET /product/slug/:slug (fallback ObjectId nếu slug là _id).
 * @param {string} slug
 * @returns {Promise<import('@/lib/api/product').Product | null>}
 */
export async function getProductBySlug(slug) {
  'use cache';
  cacheLife('hours');
  cacheTag('products');

  if (!slug) return null;

  const normalizedSlug = String(slug).trim().toLowerCase();
  if (!normalizedSlug) return null;

  cacheTag(`product:${normalizedSlug}`);

  if (/^[a-f\d]{24}$/i.test(normalizedSlug)) {
    return getProductById(normalizedSlug);
  }

  try {
    const raw = await apiGetPublic(`/product/slug/${encodeURIComponent(normalizedSlug)}`, {
      revalidate: 3600,
      tags: ['products', `product:${normalizedSlug}`],
    });
    return mapProductDetail(unwrapDetailResponse(raw));
  } catch {
    return null;
  }
}

/**
 * Tìm kiếm full-text — GET /product/search/:keySearch (public).
 *
 * @param {string} query
 * @returns {Promise<import('@/lib/api/product').Product[]>}
 */
export async function searchProducts(query) {
  const q = String(query ?? '').trim();
  if (!q) return [];

  const raw = await apiGetPublic(`/product/search/${encodeURIComponent(q)}`, {
    revalidate: 300,
    tags: ['products', 'search', `search:${q.toLowerCase()}`],
  });

  const { items } = normalizeListResponse(raw);
  return items.map(mapProductForCard);
}

/**
 * Sản phẩm liên quan cùng loại (loại trừ SP hiện tại).
 * @param {import('@/lib/api/product').Product} product
 * @param {{ limit?: number }} [params]
 */
export async function getRelatedProducts(product, params = {}) {
  const limit = params.limit ?? 8;
  const items = await getPublishedProducts({
    type: product.product_type,
    categorySlug: product.product_category_slug || undefined,
    limit: limit + 1,
  });
  return items.filter((p) => p._id !== product._id).slice(0, limit);
}

/**
 * @typedef {Object} ProductSku
 * @property {string}   _id
 * @property {string}   sku_code
 * @property {number[]} sku_tier_idx
 * @property {number}   sku_price
 * @property {number}   sku_price_sale
 * @property {number}   sku_stock
 * @property {string[]} sku_images
 * @property {string[]} [sku_videos]
 * @property {boolean}  is_default
 * @property {boolean}  is_active
 *
 * @typedef {Object} ProductVariation
 * @property {string}   _id
 * @property {string}   name
 * @property {string[]} options
 *
 * @typedef {Object} Product
 * @property {string}              _id
 * @property {string}              product_slug
 * @property {string}              product_name
 * @property {string}              [product_code]
 * @property {string}              product_thumb
 * @property {string}              [product_descriptions]
 * @property {number}              product_price
 * @property {number}              product_price_min
 * @property {number}              product_price_max
 * @property {number}              product_quantity_sold
 * @property {string}              product_type
 * @property {string}              [product_shop]
 * @property {Object}              [product_attributes]
 * @property {number}              product_ratingAverage
 * @property {boolean}             has_discount
 * @property {number}              product_discount_percentage
 * @property {{ badge_type: string, text: string }|null}    product_badge
 * @property {{ code?: string, text?: string, desc?: string }|null} product_voucher
 * @property {object | null}       [active_voucher]
 * @property {boolean}             [has_voucher_discount]
 * @property {ProductVariation[]}  product_variations
 * @property {ProductSku[]}        product_skus
 */
