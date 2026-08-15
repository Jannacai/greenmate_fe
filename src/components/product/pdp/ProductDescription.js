/**
 * Khối mô tả sản phẩm — anchor #mo-ta-san-pham.
 * Hiển thị text thuần (strip HTML từ CMS) — tránh XSS khi chưa có DOMPurify.
 *
 * @param {{ html?: string, productName: string }} props
 */
export default function ProductDescription({ html, productName }) {
  const plainText = html
    ? html.replace(/<br\s*\/?>/gi, '\n').replace(/<[^>]+>/g, '').trim()
    : '';

  return (
    <section
      id="mo-ta-san-pham"
      className="mt-10 md:mt-14 pt-8 md:pt-10 border-t border-gray-200 scroll-mt-24"
      aria-labelledby="product-description-heading"
    >
      <h2
        id="product-description-heading"
        className="text-lg md:text-[28px] font-bold text-brand-dark mb-4 md:mb-6"
      >
        Mô tả sản phẩm
      </h2>
      {plainText ? (
        <div className="text-sm md:text-base text-gray-600 leading-relaxed whitespace-pre-line max-w-3xl">
          {plainText}
        </div>
      ) : (
        <p className="text-sm md:text-base text-gray-500 leading-relaxed max-w-3xl">
          {productName} — sản phẩm organic chất lượng cao từ GreenMate.
          Nội dung mô tả chi tiết sẽ được cập nhật sớm.
        </p>
      )}
    </section>
  );
}
