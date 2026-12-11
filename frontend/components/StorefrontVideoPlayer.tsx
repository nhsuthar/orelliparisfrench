'use client';

import { useState, useEffect, useRef } from 'react';
import type { CSSProperties } from 'react';
import type { VideoPlaybackSettings } from '@/lib/types';
import VideoMuteButton from '@/components/VideoMuteButton';

export const DEFAULT_VIDEO_OPTIONS: VideoPlaybackSettings = {
  showControls: false,
  showMuteButton: false,
  autoplay: true,
  autoplayAudio: false,
};

interface StorefrontVideoPlayerProps {
  src: string;
  poster?: string;
  options?: Partial<VideoPlaybackSettings>;
  loop?: boolean;
  className?: string;
  id?: string;
  style?: CSSProperties;
  ariaLabel?: string;
  preload?: 'none' | 'metadata' | 'auto';
  muteButtonClassName?: string;
}

/** Storefront video player controlled by Admin VideoPlaybackSettings. */
export default function StorefrontVideoPlayer({
  src,
  poster,
  options,
  loop = true,
  className,
  id,
  style,
  ariaLabel,
  preload = 'metadata',
  muteButtonClassName,
}: StorefrontVideoPlayerProps) {
  const showControls = options?.showControls === true;
  const showMuteButton = options?.showMuteButton === true;
  const autoplay = options?.autoplay !== false;
  const autoplayAudio = options?.autoplayAudio === true;

  const videoRef = useRef<HTMLVideoElement>(null);
  const [muted, setMuted] = useState<boolean>(!autoplayAudio);

  useEffect(() => {
    const el = videoRef.current;
    if (!el) return;

    const shouldMute = !autoplayAudio;
    el.muted = shouldMute;
    setMuted(shouldMute);

    if (!autoplay) {
      el.pause();
      return;
    }

    const playPromise = el.play();
    if (playPromise && typeof playPromise.catch === 'function') {
      playPromise.catch(() => {
        // Fallback to muted autoplay if browser policy blocks unmuted autoplay
        if (!el.muted) {
          el.muted = true;
          setMuted(true);
          el.play().catch(() => {});
        }
      });
    }
  }, [src, autoplay, autoplayAudio]);

  return (
    <>
      <video
        ref={videoRef}
        id={id}
        src={src}
        poster={poster}
        controls={showControls}
        autoPlay={autoplay}
        loop={loop}
        muted={muted}
        playsInline
        preload={preload}
        aria-label={ariaLabel}
        className={className}
        style={showControls ? { pointerEvents: 'auto', ...style } : style}
        onVolumeChange={(e) => setMuted(e.currentTarget.muted)}
      />
      {showMuteButton && (
        <VideoMuteButton
          muted={muted}
          className={muteButtonClassName}
          onToggle={() => {
            const next = !muted;
            setMuted(next);
            if (videoRef.current) {
              videoRef.current.muted = next;
              if (!next && videoRef.current.paused) {
                videoRef.current.play().catch(() => {});
              }
            }
          }}
        />
      )}
    </>
  );
}
