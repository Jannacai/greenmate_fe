import { getStoryFallbackItems } from '@/lib/stories/storyFallback';
import StoryMenu from '@/components/common/StoryMenu';

/** StoryMenu SSR — data từ server (fallback tĩnh cho đến khi có API story). */
export default function StoryMenuIsland(props) {
  const stories = getStoryFallbackItems();
  if (!stories.length) return null;
  return <StoryMenu stories={stories} {...props} />;
}
