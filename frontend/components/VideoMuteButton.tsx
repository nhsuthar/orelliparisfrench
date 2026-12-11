'use client';

import { Volume2, VolumeX } from 'lucide-react';

interface VideoMuteButtonProps {
  muted: boolean;
  onToggle: () => void;
  className?: string;
}

/** Luxury floating toggle button for muting or unmuting video audio. */
export default function VideoMuteButton({
  muted,
  onToggle,
  className = '',
}: VideoMuteButtonProps) {
  return (
    <button
      type="button"
      onClick={(e) => {
        e.stopPropagation();
        onToggle();
      }}
      aria-label={muted ? 'Unmute video audio' : 'Mute video audio'}
      title={muted ? 'Unmute audio' : 'Mute audio'}
      className={`video-audio-toggle-btn ${className}`.trim()}
    >
      {muted ? <VolumeX className="w-3.5 h-3.5" /> : <Volume2 className="w-3.5 h-3.5" />}
      <span>{muted ? 'Unmute' : 'Mute'}</span>
    </button>
  );
}
