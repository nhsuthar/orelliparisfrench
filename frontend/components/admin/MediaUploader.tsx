'use client';

import { useState, useRef, useId } from 'react';
import { Upload, X, Loader2, CheckCircle2, Crop, Volume2, VolumeX } from 'lucide-react';
import AdminConfirmModal, { ConfirmDialogConfig } from './AdminConfirmModal';
import ImageCropModal, { CropAspectPreset } from './ImageCropModal';
import { isVideoMediaUrl } from '@/lib/media';

interface MediaUploaderProps {
  label: string;
  value: string;
  onChange: (url: string) => void;
  mediaType: 'image' | 'video' | 'media' | 'logo' | 'favicon';
  defaultAspect?: CropAspectPreset;
  helpText?: string;
  placeholder?: string;
}

function isRasterImageFile(file: File): boolean {
  const nameLower = file.name.toLowerCase();
  if (nameLower.endsWith('.svg') || nameLower.endsWith('.ico') || nameLower.endsWith('.gif')) {
    return false;
  }
  return file.type.startsWith('image/') && file.type !== 'image/svg+xml' && file.type !== 'image/gif';
}

function isEditableImageUrl(url?: string): boolean {
  if (!url) return false;
  const clean = url.trim().split(/[?#]/)[0].toLowerCase();
  if (!clean) return false;
  if (clean.endsWith('.svg') || clean.endsWith('.ico') || clean.endsWith('.gif')) return false;
  return !isVideoMediaUrl(url);
}

export default function MediaUploader({
  label,
  value,
  onChange,
  mediaType,
  defaultAspect,
  helpText,
  placeholder,
}: MediaUploaderProps) {
  const inputId = useId();
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [confirmClear, setConfirmClear] = useState<ConfirmDialogConfig | null>(null);
  const [cropFile, setCropFile] = useState<File | null>(null);
  const [cropExistingUrl, setCropExistingUrl] = useState<string | null>(null);
  const [previewMuted, setPreviewMuted] = useState(true);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const previewVideoRef = useRef<HTMLVideoElement>(null);

  const isVideo = mediaType === 'video';
  const isMixedMedia = mediaType === 'media';
  const showVideoPreview = isVideo || (isMixedMedia && isVideoMediaUrl(value));
  const resolvedAspect: CropAspectPreset =
    defaultAspect || (mediaType === 'logo' || mediaType === 'favicon' ? 'original' : '1:1');

  const acceptTypes = isVideo
    ? 'video/mp4,video/webm,video/quicktime,video/*'
    : isMixedMedia
    ? 'image/png,image/jpeg,image/webp,image/svg+xml,image/*,video/mp4,video/webm,video/quicktime,video/x-matroska,video/*'
    : mediaType === 'favicon'
    ? '.ico,image/x-icon,image/png,image/svg+xml'
    : 'image/png,image/jpeg,image/webp,image/svg+xml,image/*';

  const uploadFile = async (file: File) => {
    setUploading(true);
    setError(null);
    setNotice(null);

    try {
      const uploadMediaType = isMixedMedia
        ? file.type.startsWith('video/') || isVideoMediaUrl(file.name)
          ? 'vid'
          : 'img'
        : mediaType;
      const formData = new FormData();
      formData.append('file', file);
      formData.append('mediaType', uploadMediaType);

      const res = await fetch('/api/admin/upload', {
        method: 'POST',
        body: formData,
      });

      const data = await res.json();

      if (!res.ok || !data.success) {
        throw new Error(data.error || 'Upload failed.');
      }

      onChange(data.url);
      setNotice(`Uploaded ${data.originalName || data.fileName || 'media'} cleanly.`);
    } catch (err: any) {
      setError(err.message || 'File upload error.');
    } finally {
      setUploading(false);
    }
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (fileInputRef.current) fileInputRef.current.value = '';
    if (!file) return;

    if (mediaType !== 'video' && mediaType !== 'favicon' && isRasterImageFile(file)) {
      setError(null);
      setNotice(null);
      setCropExistingUrl(null);
      setCropFile(file);
      return;
    }

    await uploadFile(file);
  };

  const defaultBgForCrop: 'white' | 'transparent' =
    mediaType === 'logo' ||
    cropFile?.type === 'image/png' ||
    cropFile?.type === 'image/webp' ||
    cropExistingUrl?.toLowerCase().includes('.png')
      ? 'transparent'
      : 'white';

  return (
    <div className="space-y-1.5">
      {(label || value) && (
        <div className="flex items-center justify-between">
          {label ? (
            <label className="block text-xs font-semibold uppercase tracking-wider text-[#000731]">
              {label}
            </label>
          ) : (
            <span />
          )}
          {value && (
            <button
              type="button"
              onClick={() =>
                setConfirmClear({
                  title: 'Clear Media Attachment',
                  message: `Remove attached media${label ? ` for "${label}"` : ''}?`,
                  confirmLabel: 'Clear Media',
                  tone: 'danger',
                  onConfirm: () => {
                    onChange('');
                    setNotice('Media cleared. Remember to save changes.');
                    setConfirmClear(null);
                  },
                })
              }
              className="text-[0.68rem] text-rose-600 hover:text-rose-800 flex items-center gap-0.5"
            >
              <X className="w-3 h-3" />
              <span>Clear</span>
            </button>
          )}
        </div>
      )}

      {helpText && <p className="text-[0.68rem] text-[#8E909A]">{helpText}</p>}

      {error && (
        <div className="text-[0.68rem] text-rose-700 bg-rose-50 border border-rose-200 p-2 rounded">
          {error}
        </div>
      )}

      {notice && (
        <div className="text-[0.68rem] text-emerald-800 bg-emerald-50 border border-emerald-200 p-2 rounded flex items-center gap-1.5">
          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 flex-shrink-0" />
          <span>{notice}</span>
        </div>
      )}

      {/* Input & Upload Controls */}
      <div className="flex gap-2">
        <input
          type="text"
          value={value || ''}
          onChange={(e) => onChange(e.target.value)}
          placeholder={
            placeholder ||
            (isVideo
              ? 'e.g. /uploads/video.mp4 or URL'
              : isMixedMedia
              ? 'e.g. /uploads/image.png, /uploads/video.mp4 or URL'
              : 'e.g. /uploads/image.png or URL')
          }
          className="min-w-0 flex-1 px-3 py-2 text-xs font-mono border border-[#000731]/15 rounded focus:outline-none focus:border-[#B8976C] bg-white"
        />

        <input
          ref={fileInputRef}
          type="file"
          accept={acceptTypes}
          onChange={handleFileChange}
          className="hidden"
          id={`upload-${inputId}`}
        />

        <button
          type="button"
          disabled={uploading}
          onClick={() => fileInputRef.current?.click()}
          className="bg-gray-100 hover:bg-[#000731] hover:text-white text-[#000731] border border-[#000731]/20 px-3.5 py-2 text-xs uppercase font-bold tracking-wider rounded transition-all flex items-center gap-1.5 flex-shrink-0 disabled:opacity-50"
        >
          {uploading ? (
            <>
              <Loader2 className="w-3.5 h-3.5 animate-spin text-[#B8976C]" />
              <span>Uploading...</span>
            </>
          ) : (
            <>
              <Upload className="w-3.5 h-3.5" />
              <span>Upload File</span>
            </>
          )}
        </button>
      </div>

      {/* Live Preview Container */}
      {value && (
        <div className="mt-2 p-2.5 bg-[#FAF8F5] border border-[#000731]/10 rounded flex items-center justify-between gap-3 flex-wrap">
          {showVideoPreview ? (
            <div className="w-full flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="w-full max-w-sm rounded overflow-hidden border border-[#000731]/15 bg-black">
                <video
                  ref={previewVideoRef}
                  src={value}
                  controls
                  muted={previewMuted}
                  onVolumeChange={(e) => setPreviewMuted(e.currentTarget.muted)}
                  className="w-full max-h-36 object-contain"
                  preload="metadata"
                />
              </div>
              <button
                type="button"
                onClick={() => {
                  const next = !previewMuted;
                  setPreviewMuted(next);
                  if (previewVideoRef.current) {
                    previewVideoRef.current.muted = next;
                  }
                }}
                className="inline-flex items-center gap-1.5 text-[0.68rem] font-semibold uppercase tracking-wider px-2.5 py-1.5 rounded border border-[#B8976C]/50 bg-white text-[#000731] hover:bg-[#000731] hover:text-white transition-colors self-start sm:self-center flex-shrink-0"
              >
                {previewMuted ? (
                  <>
                    <VolumeX className="w-3.5 h-3.5 text-[#B8976C]" />
                    <span>Audio Muted (Unmute)</span>
                  </>
                ) : (
                  <>
                    <Volume2 className="w-3.5 h-3.5 text-emerald-600" />
                    <span>Audio On (Mute)</span>
                  </>
                )}
              </button>
            </div>
          ) : (
            <>
              <div className="flex items-center gap-3 min-w-0">
                <div className="w-14 h-14 rounded border border-[#000731]/15 bg-white p-1 flex items-center justify-center flex-shrink-0">
                  <img
                    src={value}
                    alt={label || 'Media preview'}
                    className="max-w-full max-h-full object-contain"
                    onError={(e) => {
                      (e.target as HTMLElement).style.display = 'none';
                    }}
                  />
                </div>
                <div className="text-xs min-w-0">
                  <span className="font-semibold text-[#000731] flex items-center gap-1">
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 flex-shrink-0" />
                    <span>Media Attached &amp; Valid</span>
                  </span>
                  <span className="font-mono text-[0.68rem] text-[#8E909A] break-all block max-w-xs truncate">
                    {value}
                  </span>
                </div>
              </div>

              {mediaType !== 'favicon' && isEditableImageUrl(value) && (
                <button
                  type="button"
                  disabled={uploading}
                  onClick={() => {
                    setCropFile(null);
                    setCropExistingUrl(value);
                  }}
                  className="inline-flex items-center gap-1.5 text-[0.68rem] font-semibold uppercase tracking-wider px-2.5 py-1.5 rounded border border-[#B8976C]/50 bg-white text-[#000731] hover:bg-[#000731] hover:text-white transition-colors flex-shrink-0"
                >
                  <Crop className="w-3.5 h-3.5 text-[#B8976C]" />
                  <span>Crop &amp; Adjust</span>
                </button>
              )}
            </>
          )}
        </div>
      )}

      {(cropFile || cropExistingUrl) && (
        <ImageCropModal
          file={cropFile}
          imageUrl={cropExistingUrl}
          fileNameHint={cropExistingUrl?.split('/').pop()?.split('?')[0] || 'cropped-image'}
          defaultAspect={resolvedAspect}
          defaultBackground={defaultBgForCrop}
          onCancel={() => {
            setCropFile(null);
            setCropExistingUrl(null);
          }}
          onSkipCrop={async (originalFile) => {
            setCropFile(null);
            setCropExistingUrl(null);
            await uploadFile(originalFile);
          }}
          onConfirm={async (croppedFile) => {
            setCropFile(null);
            setCropExistingUrl(null);
            await uploadFile(croppedFile);
          }}
        />
      )}

      <AdminConfirmModal config={confirmClear} onClose={() => setConfirmClear(null)} />
    </div>
  );
}
