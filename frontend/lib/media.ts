const VIDEO_EXTENSION_REGEX = /\.(mp4|webm|mov|mkv|m4v|ogv)(?:[?#].*)?$/i;

/** Returns true when a media URL or data URI points to a supported video asset. */
export function isVideoMediaUrl(url?: string): boolean {
  if (!url) return false;
  const trimmed = url.trim();
  return trimmed.startsWith('data:video/') || VIDEO_EXTENSION_REGEX.test(trimmed);
}
