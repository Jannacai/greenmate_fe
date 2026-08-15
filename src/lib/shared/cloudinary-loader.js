/**
 * Next.js custom image loader — CDN-first cho Cloudinary, fallback next/image cho local.
 * @param {{ src: string, width: number, quality?: number }} params
 * @returns {string}
 */
import { buildCloudinaryUrl, isCloudinaryUrl, isLocalImage } from '@/lib/shared/image';

export default function cloudinaryLoader({ src, width, quality }) {
  if (isCloudinaryUrl(src)) {
    return buildCloudinaryUrl(src, {
      width,
      quality: quality ?? 'auto',
      crop: 'limit',
    });
  }

  if (isLocalImage(src)) {
    const q = quality ?? 85;
    return `/_next/image?url=${encodeURIComponent(src)}&w=${width}&q=${q}`;
  }

  return src;
}
