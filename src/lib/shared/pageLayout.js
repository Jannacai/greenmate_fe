/**
 * Container ngang chuẩn storefront (Coolmate).
 * Mobile + iPad (<1024): 20px · Desktop (lg+): 60px
 */

/** Gutter ngang phone + iPad — dùng trong calc() sizes ảnh */
export const PAGE_GUTTER_MOBILE_PX = 20;

export const PAGE_GUTTER_DESKTOP_PX = 60;

/** Lớp ngoài — padding cố định, full width */
export const PAGE_OUTER_CLASS = 'w-full px-[20px] lg:px-[60px]';

/** Lớp trong — giới hạn nội dung, không padding ngang */
export const PAGE_INNER_CLASS = 'max-w-[1440px] mx-auto';

/** Overlay full-width căn padding ngang (hero title, category banner…) */
export const PAGE_PADDING_X_CLASS = 'px-[20px] lg:px-[60px]';
