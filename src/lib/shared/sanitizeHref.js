/**
 * Chỉ cho phép link nội bộ hoặc https — chặn javascript:, //evil.com, v.v.
 * @param {unknown} raw
 * @returns {string | undefined}
 */
export function sanitizeBannerHref(raw) {
  if (raw == null || raw === '') return undefined;

  const href = String(raw).trim();
  if (!href) return undefined;

  const lower = href.toLowerCase();
  if (lower.startsWith('javascript:') || lower.startsWith('data:') || lower.startsWith('vbscript:')) {
    return undefined;
  }

  if (href.startsWith('/') && !href.startsWith('//')) {
    return href;
  }

  if (/^https?:\/\//i.test(href)) {
    try {
      const url = new URL(href);
      if (url.protocol === 'http:' || url.protocol === 'https:') {
        return url.href;
      }
    } catch {
      return undefined;
    }
  }

  return undefined;
}

/**
 * Redirect path nội bộ an toàn — chặn open redirect (//evil.com).
 * @param {string | null | undefined} from
 * @param {string} baseUrl
 * @returns {string}
 */
export function safeInternalRedirectPath(from, baseUrl) {
  if (!from || !from.startsWith('/') || from.startsWith('//') || from.includes('\\')) {
    return '/';
  }

  try {
    const target = new URL(from, baseUrl);
    const base = new URL(baseUrl);
    if (target.origin !== base.origin) return '/';
    return `${target.pathname}${target.search}${target.hash}`;
  } catch {
    return '/';
  }
}
