/**
 * Cloudinary helpers — dùng cho custom loader và tối ưu ảnh CDN.
 */

const CLOUDINARY_HOST = 'res.cloudinary.com';

/**
 * @param {string} [url]
 * @returns {boolean}
 */
export function isCloudinaryUrl(url) {
  return typeof url === 'string' && url.includes(CLOUDINARY_HOST);
}

/**
 * @param {string} [src]
 * @returns {boolean}
 */
export function isLocalImage(src) {
  return typeof src === 'string' && (src.startsWith('/') || src.startsWith('.'));
}

/**
 * Build URL Cloudinary với transform width/quality.
 *
 * @param {string} src
 * @param {{ width?: number, quality?: number | string, crop?: string }} [options]
 * @returns {string}
 */
export function buildCloudinaryUrl(src, options = {}) {
  if (!src || !isCloudinaryUrl(src)) return src ?? '';

  const { width, quality = 'auto', crop = 'limit' } = options;
  const tokens = ['f_auto', `q_${quality}`];
  if (width) tokens.push(`w_${width}`, `c_${crop}`);

  return src.replace('/upload/', `/upload/${tokens.join(',')}/`);
}
