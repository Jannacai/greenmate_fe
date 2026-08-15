/**
 * Map availability từ tipjs checkout review → shape UI giỏ hàng.
 *
 * @param {unknown} raw
 * @returns {{
 *   canPlace: boolean,
 *   placeBlockReason: string | null,
 *   stockIssueBySkuId: Record<string, string>,
 * }}
 */
export function mapCheckoutAvailability(raw) {
  if (!raw || typeof raw !== 'object') {
    return {
      canPlace: true,
      placeBlockReason: null,
      stockIssueBySkuId: {},
    };
  }

  /** @type {Record<string, string>} */
  const stockIssueBySkuId = {};
  const lineIssues = raw.lineIssues ?? raw.line_issues ?? [];

  if (Array.isArray(lineIssues)) {
    for (const issue of lineIssues) {
      const skuId = issue?.sku_id ?? issue?.skuId;
      const message = issue?.message;
      if (skuId && message) {
        stockIssueBySkuId[String(skuId)] = String(message);
      }
    }
  }

  return {
    canPlace: raw.canPlace !== false,
    placeBlockReason: typeof raw.placeBlockReason === 'string' ? raw.placeBlockReason : null,
    stockIssueBySkuId,
  };
}
