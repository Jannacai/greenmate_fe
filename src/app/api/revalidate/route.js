import { timingSafeEqual } from 'crypto';
import { NextResponse } from 'next/server';
import { revalidatePath, revalidateTag } from 'next/cache';

/** Badge PLP — khớp `lib/api/product.js` cacheTag */
const PRODUCT_BADGE_TAGS = ['hot', 'new', 'sale'].flatMap((badge) => [
  `products:all:badge:${badge}`,
  `products:dryseed:badge:${badge}`,
  `products:milkseed:badge:${badge}`,
]);

/** Tag hợp lệ từ admin webhook — mở rộng thêm tag con khi invalidate */
const TAG_EXPAND = {
  products: ['products', 'search', 'products:dryseed', 'products:milkseed', ...PRODUCT_BADGE_TAGS],
  banners: [
    'banners',
    'banners:home_hero',
    'banners:hat_hero',
    'banners:sua_hero',
    'banners:strips:dryseed:l1',
    'banners:strips:dryseed:l2',
    'banners:strips:milkseed:l1',
    'banners:strips:milkseed:l2',
  ],
  categories: [
    'categories',
    'categories:dryseed',
    'categories:milkseed',
    'category-menu-tabs',
    'banners:big_category',
  ],
  discounts: ['discounts'],
};

const VALID_TAGS = new Set([
  'banners',
  'banners:home_hero',
  'banners:hat_hero',
  'banners:sua_hero',
  'banners:strips:dryseed:l1',
  'banners:strips:dryseed:l2',
  'banners:strips:milkseed:l1',
  'banners:strips:milkseed:l2',
  'products',
  'search',
  'products:dryseed',
  'products:milkseed',
  'categories',
  'categories:dryseed',
  'categories:milkseed',
  'category-menu-tabs',
  'banners:big_category',
  'discounts',
  ...PRODUCT_BADGE_TAGS,
]);

/** Tag PDP — product:{slug} hoặc product:id:{objectId} */
function isProductDetailTag(tag) {
  if (/^product:[a-z0-9-]+$/.test(tag)) return true;
  if (/^product:id:[a-f\d]{24}$/i.test(tag)) return true;
  return false;
}

/** Tag PLP danh mục — category:{slug} */
function isCategoryDetailTag(tag) {
  return /^category:[a-z0-9-]+$/.test(tag);
}

/** Tag PDP canonical — pdp:{categorySlug}/{productSlug} */
function isPdpPathTag(tag) {
  return /^pdp:[a-z0-9-]+\/[a-z0-9-]+$/.test(tag);
}

/** Tag PLP danh mục — products:cat:{slug} */
function isProductsCategoryTag(tag) {
  return /^products:cat:[a-z0-9-]+$/.test(tag);
}

/** Tag badge PLP — products:{type}:badge:{badge} */
function isProductsBadgeTag(tag) {
  return /^products:(dryseed|milkseed|all):badge:(hot|new|sale)$/.test(tag);
}

/** Tag voucher giỏ public — discounts:public:{shopId} */
function isDiscountsPublicTag(tag) {
  return /^discounts:public:[a-z0-9]+$/.test(tag);
}

/** Tag search storefront — invalidate toàn bộ cache GET /product/search */
function isSearchTag(tag) {
  return tag === 'search' || /^search:[^:]+$/.test(tag);
}

/**
 * @param {string} tag
 */
function isAllowedRevalidateTag(tag) {
  return VALID_TAGS.has(tag)
    || isSearchTag(tag)
    || isProductDetailTag(tag)
    || isCategoryDetailTag(tag)
    || isPdpPathTag(tag)
    || isProductsCategoryTag(tag)
    || isProductsBadgeTag(tag)
    || isDiscountsPublicTag(tag);
}

const REVALIDATE_SECRET_HEADER = 'x-revalidate-secret';

/**
 * So sánh secret constant-time — tránh timing attack.
 * @param {string | null | undefined} provided
 * @param {string} expected
 */
function secretsMatch(provided, expected) {
  if (!provided || !expected) return false;
  const a = Buffer.from(provided);
  const b = Buffer.from(expected);
  if (a.length !== b.length) return false;
  return timingSafeEqual(a, b);
}

/**
 * Next.js 16 + `use cache`: cần profile `'max'` để expire ngay (không chỉ SWR).
 * @param {string} tag
 */
function invalidateTag(tag) {
  revalidateTag(tag, 'max');
}

/** Làm mới route catalog + PDP sau khi tag `products` đổi (voucher, giá…) */
function revalidateProductCatalogPaths() {
  revalidatePath('/', 'layout');
  revalidatePath('/hat-dinh-duong', 'layout');
  revalidatePath('/sua-hat-organic', 'layout');
  revalidatePath('/danh-muc', 'layout');
  revalidatePath('/san-pham', 'layout');
  revalidatePath('/tim-kiem', 'layout');
  revalidatePath('/cart', 'layout');
}

/**
 * POST /api/revalidate
 * Header: x-revalidate-secret: <REVALIDATE_SECRET>
 * Body: { tag: string }
 *
 * Webhook nội bộ — greenmate_admin gọi sau khi create/update/delete banner, product...
 */
export async function POST(request) {
  const revalidateSecret = process.env.REVALIDATE_SECRET?.trim();
  const providedSecret = request.headers.get(REVALIDATE_SECRET_HEADER)?.trim();

  if (!revalidateSecret || !secretsMatch(providedSecret, revalidateSecret)) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  let body;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: 'Body JSON không hợp lệ' }, { status: 400 });
  }

  const tag = typeof body?.tag === 'string' ? body.tag.trim() : '';

  if (!tag) {
    return NextResponse.json({ error: 'Thiếu tag' }, { status: 400 });
  }

  if (!isAllowedRevalidateTag(tag)) {
    return NextResponse.json({ error: `Tag không hợp lệ: ${tag}` }, { status: 400 });
  }

  const tagsToInvalidate = TAG_EXPAND[tag] ?? [tag];
  for (const t of tagsToInvalidate) {
    invalidateTag(t);
  }

  if (tag.startsWith('product:') && !tag.startsWith('product:id:')) {
    const slug = tag.slice('product:'.length);
    if (slug) {
      revalidatePath(`/san-pham/${slug}`);
    }
  }

  if (tag.startsWith('pdp:')) {
    const path = tag.slice('pdp:'.length);
    if (path) {
      revalidatePath(`/danh-muc/${path}`);
    }
  }

  if (tag.startsWith('category:')) {
    const slug = tag.slice('category:'.length);
    if (slug) {
      revalidatePath(`/danh-muc/${slug}`);
    }
  }

  if (tag === 'products' || tag === 'search') {
    revalidateProductCatalogPaths();
  }
  if (tag === 'discounts') {
    revalidatePath('/cart', 'layout');
    revalidateProductCatalogPaths();
  }
  if (isProductsCategoryTag(tag)) {
    const catSlug = tag.slice('products:cat:'.length);
    if (catSlug) {
      revalidatePath(`/danh-muc/${catSlug}`);
    }
  }
  if (tag === 'banners' || tag === 'categories') {
    revalidatePath('/');
    revalidatePath('/hat-dinh-duong');
    revalidatePath('/sua-hat-organic');
  }

  return NextResponse.json({ revalidated: true, tag, tags: tagsToInvalidate });
}
