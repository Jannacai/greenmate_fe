/**
 * Xóa query mở modal auth khỏi URL — tránh AuthUrlListener mở lại sau login/refresh.
 *
 * @param {URLSearchParams} params
 */
export function stripAuthSearchParams(params) {
  params.delete('auth');
  params.delete('from');
  params.delete('message');
  params.delete('reason');
}

/**
 * @param {string} pathname
 * @param {URLSearchParams} searchParams
 * @returns {string}
 */
export function buildPathWithoutAuthQuery(pathname, searchParams) {
  const nextParams = new URLSearchParams(searchParams.toString());
  stripAuthSearchParams(nextParams);
  const qs = nextParams.toString();
  return qs ? `${pathname}?${qs}` : pathname;
}
