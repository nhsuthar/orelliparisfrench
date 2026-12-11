'use client';

import type { VideoPlaybackSettings } from '@/lib/types';

export const ADMIN_DEFAULT_VIDEO_OPTIONS: VideoPlaybackSettings = {
  showControls: false,
  showMuteButton: false,
  autoplay: true,
  autoplayAudio: false,
};

interface VideoOptionsFieldsProps {
  title?: string;
  description?: string;
  value?: Partial<VideoPlaybackSettings>;
  onChange: (next: VideoPlaybackSettings) => void;
}

/** Shared Admin checkboxes for controlling frontend video controls, mute toggle, and audio autoplay. */
export default function VideoOptionsFields({
  title = 'Frontend Video Playback Options',
  description,
  value,
  onChange,
}: VideoOptionsFieldsProps) {
  const current: VideoPlaybackSettings = {
    ...ADMIN_DEFAULT_VIDEO_OPTIONS,
    ...(value || {}),
  };

  const update = (key: keyof VideoPlaybackSettings, checked: boolean) => {
    onChange({ ...current, [key]: checked });
  };

  return (
    <div className="bg-[#FAF8F5] border border-[#000731]/10 rounded p-3 space-y-2">
      <div>
        <div className="text-[0.68rem] font-bold uppercase tracking-wider text-[#000731]">
          {title}
        </div>
        {description && <p className="text-[0.66rem] text-[#5A5D6B] mt-0.5">{description}</p>}
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
        <label className="flex items-center gap-2 text-xs text-[#000731] cursor-pointer">
          <input
            type="checkbox"
            checked={current.autoplay}
            onChange={(e) => update('autoplay', e.target.checked)}
            className="accent-[#000731] w-3.5 h-3.5"
          />
          <span>Autoplay Video</span>
        </label>
        <label className="flex items-center gap-2 text-xs text-[#000731] cursor-pointer">
          <input
            type="checkbox"
            checked={current.autoplayAudio}
            onChange={(e) => update('autoplayAudio', e.target.checked)}
            className="accent-[#000731] w-3.5 h-3.5"
          />
          <span>Autoplay With Audio (Unmuted)</span>
        </label>
        <label className="flex items-center gap-2 text-xs text-[#000731] cursor-pointer">
          <input
            type="checkbox"
            checked={current.showControls}
            onChange={(e) => update('showControls', e.target.checked)}
            className="accent-[#000731] w-3.5 h-3.5"
          />
          <span>Show Video Player Controls</span>
        </label>
        <label className="flex items-center gap-2 text-xs text-[#000731] cursor-pointer">
          <input
            type="checkbox"
            checked={current.showMuteButton}
            onChange={(e) => update('showMuteButton', e.target.checked)}
            className="accent-[#000731] w-3.5 h-3.5"
          />
          <span>Show Mute / Unmute Button</span>
        </label>
      </div>
    </div>
  );
}
