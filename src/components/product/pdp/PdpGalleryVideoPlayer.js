'use client';

import Image from 'next/image';
import {
  forwardRef,
  useCallback,
  useEffect,
  useImperativeHandle,
  useMemo,
  useRef,
  useState,
} from 'react';
import {
  getPlaybackVideoUrl,
  releaseVideoElement,
  resolveVideoPosterUrl,
} from '@/lib/shared/video';
import { IconPause, IconPlay } from '@/components/product/pdp/PdpIcons';
import { PDP_MAIN_IMAGE_SIZES } from '@/lib/shared/breakpoints';
import { cn } from '@/lib/utils';

/** Lớp fill media gallery — tránh viền đen sub-pixel / letterbox */
const PDP_VIDEO_MEDIA_FILL_CLASS =
  'absolute inset-0 block h-full w-full min-h-full min-w-full object-cover object-center scale-[1.02]';

/** Tỉ lệ viewport tối thiểu để autoplay video (Intersection Observer) */
const VIEWPORT_PLAY_THRESHOLD = 0.25;


/**
 * @typedef {{ toggle: () => void }} PdpGalleryVideoPlayerHandle
 */

/**
 * Player video gallery PDP — preload metadata, autoplay khi visible (IO), URL gốc Cloudinary.
 *
 * @param {{
 *   src: string,
 *   fallbackPoster?: string,
 *   className?: string,
 *   active?: boolean,
 *   onPlayingChange?: (playing: boolean) => void,
 * }} props
 */
const PdpGalleryVideoPlayer = forwardRef(function PdpGalleryVideoPlayer(
  { src, fallbackPoster = '', className, active = true, onPlayingChange },
  ref,
) {
  const containerRef = useRef(null);
  const videoRef = useRef(null);
  const userPausedRef = useRef(false);
  const isInViewRef = useRef(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const [showCoverPoster, setShowCoverPoster] = useState(true);
  const playbackSrc = useMemo(() => getPlaybackVideoUrl(src), [src]);
  const [videoSrc, setVideoSrc] = useState('');
  const posterSrc = useMemo(
    () => resolveVideoPosterUrl(src, 'pdpMain', fallbackPoster),
    [src, fallbackPoster],
  );

  useEffect(() => {
    setVideoSrc(playbackSrc || src);
  }, [playbackSrc, src]);

  const hideCoverPoster = useCallback(() => {
    setShowCoverPoster(false);
  }, []);

  const playVideo = useCallback(({ userInitiated = false } = {}) => {
    const el = videoRef.current;
    if (!el || userPausedRef.current) return;
    if (!userInitiated && (!isInViewRef.current || document.hidden)) return;

    hideCoverPoster();
    const attempt = el.play();
    if (attempt?.catch) {
      attempt.catch(() => {
        setIsPlaying(false);
        setShowCoverPoster(true);
      });
    }
  }, [hideCoverPoster]);

  const tryAutoplay = useCallback(() => {
    playVideo({ userInitiated: false });
  }, [playVideo]);

  const handleToggle = useCallback(() => {
    const el = videoRef.current;
    if (!el) return;

    if (el.paused) {
      userPausedRef.current = false;
      playVideo({ userInitiated: true });
      return;
    }

    userPausedRef.current = true;
    el.pause();
    setShowCoverPoster(true);
  }, [playVideo]);

  useImperativeHandle(ref, () => ({
    toggle: handleToggle,
  }), [handleToggle]);

  useEffect(() => {
    userPausedRef.current = false;
    isInViewRef.current = false;
    setShowCoverPoster(true);
    setIsPlaying(false);

    const el = videoRef.current;
    if (el) {
      el.currentTime = 0;
    }
  }, [playbackSrc, src, active]);

  useEffect(() => {
    onPlayingChange?.(isPlaying);
  }, [isPlaying, onPlayingChange]);

  useEffect(() => {
    const el = videoRef.current;
    if (!el || !active) return undefined;

    const onPlay = () => {
      setIsPlaying(true);
      hideCoverPoster();
    };
    const onPause = () => setIsPlaying(false);
    const onLoadedData = () => {
      if (!el.paused) hideCoverPoster();
    };
    const onError = () => {
      if (videoSrc !== src && src) {
        setVideoSrc(src);
        return;
      }
      setIsPlaying(false);
      setShowCoverPoster(true);
    };

    el.addEventListener('play', onPlay);
    el.addEventListener('pause', onPause);
    el.addEventListener('loadeddata', onLoadedData);
    el.addEventListener('error', onError);

    function onVisibility() {
      if (!el) return;
      if (document.hidden) {
        el.pause();
        return;
      }
      if (isInViewRef.current && !userPausedRef.current) {
        tryAutoplay();
      }
    }

    document.addEventListener('visibilitychange', onVisibility);
    return () => {
      el.removeEventListener('play', onPlay);
      el.removeEventListener('pause', onPause);
      el.removeEventListener('loadeddata', onLoadedData);
      el.removeEventListener('error', onError);
      document.removeEventListener('visibilitychange', onVisibility);
    };
  }, [active, videoSrc, src, tryAutoplay, hideCoverPoster]);

  useEffect(() => {
    const root = containerRef.current;
    const el = videoRef.current;
    if (!root || !el || !active) return undefined;

    const observer = new IntersectionObserver(
      ([entry]) => {
        isInViewRef.current = entry.isIntersecting
          && entry.intersectionRatio >= VIEWPORT_PLAY_THRESHOLD;

        if (isInViewRef.current && !userPausedRef.current && !document.hidden) {
          tryAutoplay();
          return;
        }

        if (!isInViewRef.current) {
          el.pause();
        }
      },
      { threshold: [0, VIEWPORT_PLAY_THRESHOLD] },
    );

    observer.observe(root);
    return () => observer.disconnect();
  }, [active, videoSrc, tryAutoplay]);

  useEffect(() => () => releaseVideoElement(videoRef.current), []);

  if (!active || !src) return null;

  return (
    <button
      ref={containerRef}
      type="button"
      onClick={handleToggle}
      className={cn(
        'group absolute inset-0 z-[2] block h-full w-full cursor-pointer overflow-hidden border-0 bg-brand-light p-0 outline-none',
        className,
      )}
      aria-label={isPlaying ? 'Tạm dừng video' : 'Phát video'}
    >
      <video
        ref={videoRef}
        src={videoSrc || playbackSrc}
        className={cn('pointer-events-none z-0', PDP_VIDEO_MEDIA_FILL_CLASS)}
        muted
        loop
        playsInline
        preload="auto"
        disablePictureInPicture
        aria-hidden
      />

      {showCoverPoster && posterSrc && (
        <Image
          src={posterSrc}
          alt=""
          fill
          sizes={PDP_MAIN_IMAGE_SIZES}
          quality={90}
          priority
          className="pointer-events-none z-[1] object-cover object-center scale-[1.02]"
        />
      )}

      <span
        className={cn(
          'pointer-events-none absolute inset-0 z-[1] flex items-center justify-center transition-opacity duration-150',
          isPlaying
            ? 'opacity-0 group-hover:opacity-100'
            : 'bg-black/10 opacity-100',
        )}
      >
        <span className="flex h-14 w-14 items-center justify-center rounded-full bg-white/90 text-brand-dark shadow-md">
          {isPlaying ? (
            <IconPause className="h-6 w-6" />
          ) : (
            <IconPlay className="ml-0.5 h-6 w-6" />
          )}
        </span>
      </span>
    </button>
  );
});

export default PdpGalleryVideoPlayer;
