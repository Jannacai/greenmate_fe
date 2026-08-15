/**
 * Story menu fallback — dữ liệu tĩnh server-side cho đến khi có API story.
 */

/** @typedef {{ id: number, title: string, story_avatar: string, is_viewed: boolean }} StoryItem */

/** @type {StoryItem[]} */
export const STORY_FALLBACK_ITEMS = [
  { id: 1, title: 'Hạnh Nhân', story_avatar: '/images/story/hanh-nhan.jpg', is_viewed: false },
  { id: 2, title: 'Óc Chó', story_avatar: '/images/story/oc-cho.jpg', is_viewed: false },
  { id: 3, title: 'Hạt Điều', story_avatar: '/images/story/hat-dieu.jpg', is_viewed: true },
  { id: 4, title: 'Macadamia', story_avatar: '/images/story/macadamia.jpg', is_viewed: false },
  { id: 5, title: 'Dẻ Cười', story_avatar: '/images/story/de-cuoi.jpg', is_viewed: true },
  { id: 6, title: 'Hạt DD', story_avatar: '/images/story/hat-dinh-duong.jpg', is_viewed: false },
  { id: 7, title: 'Hạnh Nhân', story_avatar: '/images/story/hanh-nhan.jpg', is_viewed: true },
  { id: 8, title: 'Óc Chó', story_avatar: '/images/story/oc-cho.jpg', is_viewed: false },
];

/** @returns {StoryItem[]} */
export function getStoryFallbackItems() {
  return STORY_FALLBACK_ITEMS;
}
