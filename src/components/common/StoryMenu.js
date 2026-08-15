'use client';

import { useState, useEffect, useSyncExternalStore } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { useScrollHeader } from '@/hooks/useScrollHeader';
import { cn } from '@/lib/utils';
import {
  MOBILE_STORY_STRIP_SPACER_CLASS,
  STORY_CIRCLE_INNER_CLASS,
  STORY_CIRCLE_INNER_DESKTOP_CLASS,
  STORY_IMAGE_SIZES,
  STORY_LABEL_MAX_W_CLASS,
  STORY_LABEL_MAX_W_DESKTOP_CLASS,
  STORY_LIST_GAP_CLASS,
  STORY_LIST_GAP_DESKTOP_CLASS,
  STORY_STRIP_PY_CLASS,
  STORY_STRIP_DESKTOP_L1_SECTION_CLASS,
  STORY_STRIP_DESKTOP_PADDING_CLASS,
  STORY_STRIP_DESKTOP_SECTION_CLASS,
} from '@/lib/shared/breakpoints';
import PromotionBar from '@/components/layout/PromotionBar';
import PageContainer from '@/components/common/PageContainer';

function subscribeNoop() {
  return () => { };
}

/** SSR=false · client=true — không cần useEffect setState */
function useClientHydrated() {
  return useSyncExternalStore(subscribeNoop, () => true, () => false);
}

/**
 * @param {{ story: object, layout?: 'strip' | 'desktop' }} props
 */
function StoryItem({ story, layout = 'strip' }) {
  const [imgError, setImgError] = useState(false);
  const unviewed = !story.is_viewed;
  const circleClass = layout === 'desktop' ? STORY_CIRCLE_INNER_DESKTOP_CLASS : STORY_CIRCLE_INNER_CLASS;
  const labelMaxClass = layout === 'desktop' ? STORY_LABEL_MAX_W_DESKTOP_CLASS : STORY_LABEL_MAX_W_CLASS;

  return (
    <li className="flex flex-col items-center shrink-0">
      <Link
        href={`/story/${story.id}`}
        aria-label={`Xem story: ${story.title}`}
        className={cn(
          'flex flex-col items-center gap-1.5',
          'transition-transform duration-200 hover:scale-110 active:scale-95',
        )}
      >
        <div
          className={cn(
            'rounded-full shrink-0 w-fit',
            unviewed
              ? 'p-[2.5px] bg-gradient-to-tr from-brand-primary via-green-400 to-brand-accent'
              : 'p-[2px] bg-gray-200',
          )}
        >
          <div className="rounded-full bg-white p-[1.5px]">
            <div className={cn('rounded-full overflow-hidden relative bg-gray-100', circleClass)}>
              {!imgError ? (
                <Image
                  src={story.story_avatar}
                  alt={story.title}
                  fill
                  sizes={STORY_IMAGE_SIZES}
                  quality={85}
                  className="object-cover"
                  onError={() => setImgError(true)}
                />
              ) : (
                <span
                  className={cn(
                    'flex w-full h-full items-center justify-center font-bold select-none text-white',
                    'text-[16px] md:text-[20px]',
                    layout === 'desktop' && 'text-[20px]',
                  )}
                  style={{
                    background: unviewed
                      ? 'linear-gradient(135deg, #6B4E3D, #A67B4A, #D4A373)'
                      : '#d1d5db',
                  }}
                  aria-hidden="true"
                >
                  {story.title.charAt(0)}
                </span>
              )}
            </div>
          </div>
        </div>

        <span
          className={cn(
            'text-[10px] lg:text-xs font-medium text-brand-dark text-center truncate leading-tight',
            labelMaxClass,
          )}
        >
          {story.title}
        </span>
      </Link>
    </li>
  );
}

/**
 * StoryMenu — desktop (lg+): hàng ngang trong flow.
 * Mobile + iPad: fixed dưới header, chỉ hiện ở đầu trang; ẩn khi đã scroll (kể cả scroll lên).
 *
 * @param {{ stories?: object[], isCategoryL1Page?: boolean }} props
 */
export default function StoryMenu({ stories = [], isCategoryL1Page = false }) {
  const { scrolled } = useScrollHeader();
  const hydrated = useClientHydrated();
  const [allowTransition, setAllowTransition] = useState(false);

  useEffect(() => {
    const id = requestAnimationFrame(() => setAllowTransition(true));
    return () => cancelAnimationFrame(id);
  }, []);

  if (!stories.length) return null;

  const safeScrolled = hydrated ? scrolled : false;

  /*
    Mobile story strip: chỉ hiện ở đầu trang (scrollY ≤ threshold).
    Không hiện lại khi scroll lên giữa trang — khác Header Topbar.
  */
  const visible = !safeScrolled;

  return (
    <>
      <section
        aria-label="Stories nổi bật"
        className={cn(
          'hidden lg:block',
          isCategoryL1Page ? STORY_STRIP_DESKTOP_L1_SECTION_CLASS : STORY_STRIP_DESKTOP_SECTION_CLASS,
        )}
      >
        <PageContainer innerClassName={STORY_STRIP_DESKTOP_PADDING_CLASS}>
          <ul className={cn('flex items-start justify-center', STORY_LIST_GAP_DESKTOP_CLASS)}>
            {stories.map((story) => (
              <StoryItem key={story.id} story={story} layout="desktop" />
            ))}
          </ul>
        </PageContainer>
      </section>

      <div className={cn(MOBILE_STORY_STRIP_SPACER_CLASS)} aria-hidden="true" />

      <section
        aria-label="Stories nổi bật"
        className={cn(
          'lg:hidden fixed left-0 w-full z-40',
          'bg-white/95 backdrop-blur-sm shadow-sm',
          'will-change-transform',
          allowTransition && 'transition-[transform,opacity] duration-300 ease-out',
          visible ? 'translate-y-0 opacity-100' : '-translate-y-[calc(100%+84px)] opacity-0',
        )}
        style={{ top: '84px' }}
      >
        <ul
          className={cn(
            'scrollbar-none flex items-start overflow-x-auto px-[20px]',
            STORY_LIST_GAP_CLASS,
            STORY_STRIP_PY_CLASS,
          )}
          style={{ scrollbarWidth: 'none' }}
        >
          {stories.map((story) => (
            <StoryItem key={story.id} story={story} layout="strip" />
          ))}
        </ul>

        <PromotionBar />
      </section>
    </>
  );
}
