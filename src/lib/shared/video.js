const CLOUDINARY_HOST = 'res.cloudinary.com';

/** @type {Record<string, { width?: number, height?: number, crop?: string, quality?: string, format?: string, startOffset?: string }>} */
export const VIDEO_POSTER_PRESETS = {
  /** Thumbnail gallery dọc ~68×102 @2x (2:3) */
  pdpThumb: { width: 136, height: 204, crop: 'fill', quality: 'auto', format: 'jpg', startOffset: '0' },
  /** Ảnh chính PDP desktop 530×800 (~1535×730 viewport) */
  pdpMain: { width: 530, height: 800, crop: 'fill', quality: 'auto', format: 'jpg', startOffset: '0' },
};

function isCloudinaryUrl(url) {
  return typeof url === 'string' && url.includes(CLOUDINARY_HOST);
}

export function isCloudinaryVideoUrl(url) {
  return isCloudinaryUrl(url) && url.includes('/video/upload/');
}

function isTransformSegment(segment) {
  if (!segment || (segment.startsWith('v') && /^v\d+$/.test(segment))) return false;
  return segment.split(',').every((token) => /^[a-z0-9]+_[^,/]+$/i.test(token.trim()));
}

function getCanonicalStorageUrl(url) {
  if (!url || !isCloudinaryUrl(url)) return url ?? '';

  const videoMarker = '/video/upload/';
  const imageMarker = '/upload/';
  const marker = url.includes(videoMarker) ? videoMarker : imageMarker;
  const idx = url.indexOf(marker);
  if (idx === -1) return url;

  const prefix = url.slice(0, idx + marker.length);
  const segments = url.slice(idx + marker.length).split('/');

  while (segments.length > 0 && isTransformSegment(segments[0])) {
    segments.shift();
  }

  return prefix + segments.join('/');
}

function resolvePosterOptions(presetOrOptions) {
  if (typeof presetOrOptions === 'string') {
    return VIDEO_POSTER_PRESETS[presetOrOptions] ?? VIDEO_POSTER_PRESETS.pdpThumb;
  }
  return presetOrOptions ?? VIDEO_POSTER_PRESETS.pdpThumb;
}

function buildVideoTransformString(opts) {
  const tokens = [];
  if (opts.format) tokens.push(`f_${opts.format}`);
  if (opts.quality) tokens.push(`q_${opts.quality}`);
  if (opts.width) tokens.push(`w_${opts.width}`);
  if (opts.height) tokens.push(`h_${opts.height}`);
  if (opts.crop) tokens.push(`c_${opts.crop}`);
  if (opts.startOffset != null) tokens.push(`so_${opts.startOffset}`);
  return tokens.join(',');
}

/**
 * Frame đầu video Cloudinary → JPG cho thumbnail gallery.
 *
 * @param {string} src
 * @param {keyof VIDEO_POSTER_PRESETS | object} [preset='pdpThumb']
 */
export function getVideoPosterUrl(src, preset = 'pdpThumb') {
  if (!src) return '';
  if (!isCloudinaryVideoUrl(src)) return '';

  const opts = resolvePosterOptions(preset);
  const transforms = buildVideoTransformString(opts);
  const canonical = getCanonicalStorageUrl(src);

  let url = transforms
    ? canonical.replace('/video/upload/', `/video/upload/${transforms}/`)
    : canonical;

  if (/\.(mp4|webm|mov)(\?.*)?$/i.test(url)) {
    return url.replace(/\.(mp4|webm|mov)(\?.*)?$/i, '.jpg$2');
  }

  return `${url}.jpg`;
}

/**
 * Poster video PDP — ưu tiên ảnh SKU (Coolmate), fallback frame Cloudinary.
 *
 * @param {string} src
 * @param {keyof VIDEO_POSTER_PRESETS | object} [preset='pdpThumb']
 * @param {string} [fallback='']
 * @returns {string}
 */
export function resolveVideoPosterUrl(src, preset = 'pdpThumb', fallback = '') {
  if (fallback) return fallback;
  return getVideoPosterUrl(src, preset);
}

/**
 * URL phát video PDP — file gốc Cloudinary (không transform).
 * Transform q_/w_/f_auto có thể 404 hoặc transcode lỗi → video không hiện; gốc vừa nét vừa ổn định.
 *
 * @param {string} src
 * @returns {string}
 */
export function getPlaybackVideoUrl(src) {
  if (!src) return '';
  if (!isCloudinaryVideoUrl(src)) return src;
  return getCanonicalStorageUrl(src);
}

/**
 * @param {string} src
 * @param {{ quality?: string, format?: string, width?: number }} [options]
 */
export function getOptimizedVideoUrl(src, options = { quality: 'auto', format: 'auto' }) {
  if (!src) return '';
  if (!isCloudinaryVideoUrl(src)) return src;

  const tokens = [];
  if (options.format) tokens.push(`f_${options.format}`);
  if (options.quality) tokens.push(`q_${options.quality}`);
  if (options.width) tokens.push(`w_${options.width}`);
  const transforms = tokens.join(',');
  if (!transforms) return getCanonicalStorageUrl(src);

  const canonical = getCanonicalStorageUrl(src);
  return canonical.replace('/video/upload/', `/video/upload/${transforms}/`);
}

/** @param {HTMLVideoElement | null | undefined} el */
export function releaseVideoElement(el) {
  if (!el) return;
  el.pause();
  el.removeAttribute('src');
  el.load();
}
