'use client';

import { useState, useRef } from 'react';
import { Upload, X, Film, Image as ImageIcon, Loader2, CheckCircle2, Play } from 'lucide-react';
import AdminConfirmModal, { ConfirmDialogConfig } from './AdminConfirmModal';
import { isVideoMediaUrl } from '@/lib/media';

interface MediaUploaderProps {
  label: string;
  value: string;
  onChange: (url: string) => void;
  mediaType: 'image' | 'video' | 'media' | 'logo' | 'favicon';
  helpText?: string;
  placeholder?: string;
}

export default function MediaUploader({
  label,
  value,
  onChange,
  mediaType,
  helpText,
  placeholder,
}: MediaUploaderProps) {
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [confirmClear, setConfirmClear] = useState<ConfirmDialogConfig | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const isVideo = mediaType === 'video';
  const isMixedMedia = mediaType === 'media';
  const showVideoPreview = isVideo || (isMixedMedia && isVideoMediaUrl(value));
  const acceptTypes = isVideo
    ? 'video/mp4,video/webm,video/quicktime,video/*'
    : isMixedMedia
    ? 'image/png,image/jpeg,image/webp,image/svg+xml,image/*,video/mp4,video/webm,video/quicktime,video/x-matroska,video/*'
    : mediaType === 'favicon'
    ? '.ico,image/x-icon,image/png,image/svg+xml'
    : 'image/png,image/jpeg,image/webp,image/svg+xml,image/*';

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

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
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  return (
    <div className="space-y-1.5">
      <div className="flex items-center justify-between">
        <label className="block text-xs font-semibold uppercase tracking-wider text-[#000731]">
          {label}
        </label>
        {value && (
          <button
            type="button"
            onClick={() =>
              setConfirmClear({
                title: 'Clear Media Attachment',
                message: `Remove attached media for "${label}"?`,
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
          id={`upload-${label.replace(/[^a-zA-Z0-9]/g, '-')}`}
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
        <div className="mt-2 p-2.5 bg-[#FAF8F5] border border-[#000731]/10 rounded flex items-center gap-3">
          {showVideoPreview ? (
            <div className="w-full max-w-sm rounded overflow-hidden border border-[#000731]/15 bg-black">
              <video
                src={value}
                controls
                className="w-full max-h-36 object-contain"
                preload="metadata"
              />
            </div>
          ) : (
            <div className="flex items-center gap-3">
              <div className="w-14 h-14 rounded border border-[#000731]/15 bg-white p-1 flex items-center justify-center flex-shrink-0">
                <img
                  src={value}
                  alt={label}
                  className="max-w-full max-h-full object-contain"
                  onError={(e) => {
                    (e.target as HTMLElement).style.display = 'none';
                  }}
                />
              </div>
              <div className="text-xs">
                <span className="font-semibold text-[#000731] flex items-center gap-1">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                  <span>Media Attached &amp; Valid</span>
                </span>
                <span className="font-mono text-[0.68rem] text-[#8E909A] break-all block max-w-xs truncate">
                  {value}
                </span>
              </div>
            </div>
          )}
        </div>
      )}

      <AdminConfirmModal config={confirmClear} onClose={() => setConfirmClear(null)} />
    </div>
  );
}
