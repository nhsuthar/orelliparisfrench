'use client';

import { useState, useEffect, useRef, useCallback } from 'react';
import { createPortal } from 'react-dom';
import {
  X,
  RotateCw,
  FlipHorizontal,
  ZoomIn,
  ZoomOut,
  Maximize2,
  Minimize2,
  RotateCcw,
  Check,
  Sun,
  Contrast,
  Droplets,
  Upload,
  Lock,
  Unlock,
} from 'lucide-react';

export type CropAspectPreset =
  | '1:1'
  | '1:1-500'
  | '1:1-400'
  | '400:450'
  | '400:450-1x'
  | '4:5'
  | '4:5-600'
  | '4:3-640'
  | '16:9'
  | '16:9-960'
  | 'original'
  | 'custom';

interface ImageCropModalProps {
  file: File | null;
  imageUrl?: string | null;
  fileNameHint?: string;
  defaultAspect?: CropAspectPreset;
  defaultBackground?: 'transparent' | 'white';
  onCancel: () => void;
  onSkipCrop?: (file: File) => void;
  onConfirm: (croppedFile: File) => void;
}

const ASPECT_OPTIONS: Array<{
  id: CropAspectPreset;
  label: string;
  sublabel: string;
  width?: number;
  height?: number;
}> = [
  { id: '1:1', label: '1:1 Square', sublabel: '800×800', width: 800, height: 800 },
  { id: '1:1-500', label: '1:1 Compact', sublabel: '500×500', width: 500, height: 500 },
  { id: '1:1-400', label: '1:1 Small', sublabel: '400×400', width: 400, height: 400 },
  { id: '400:450', label: 'PDP Stack 2×', sublabel: '800×900', width: 800, height: 900 },
  { id: '400:450-1x', label: 'PDP Stack 1×', sublabel: '400×450', width: 400, height: 450 },
  { id: '4:5', label: '4:5 Editorial', sublabel: '800×1000', width: 800, height: 1000 },
  { id: '4:5-600', label: '4:5 Compact', sublabel: '600×750', width: 600, height: 750 },
  { id: '4:3-640', label: '4:3 Card', sublabel: '640×480', width: 640, height: 480 },
  { id: '16:9', label: '16:9 Banner', sublabel: '1600×900', width: 1600, height: 900 },
  { id: '16:9-960', label: '16:9 Small', sublabel: '960×540', width: 960, height: 540 },
  { id: 'original', label: 'Original', sublabel: 'Auto ratio' },
  { id: 'custom', label: 'Custom Size', sublabel: 'Manual W × H' },
];

function clampDim(val: number, fallback = 800): number {
  if (!Number.isFinite(val)) return fallback;
  return Math.max(32, Math.min(4000, Math.round(val)));
}

export default function ImageCropModal({
  file,
  imageUrl,
  fileNameHint,
  defaultAspect = '1:1',
  defaultBackground = 'transparent',
  onCancel,
  onSkipCrop,
  onConfirm,
}: ImageCropModalProps) {
  const [imgEl, setImgEl] = useState<HTMLImageElement | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [aspect, setAspect] = useState<CropAspectPreset>(defaultAspect);
  const [framingMode, setFramingMode] = useState<'contain' | 'cover'>('contain');
  const [customWidth, setCustomWidth] = useState<number>(800);
  const [customHeight, setCustomHeight] = useState<number>(800);
  const [lockRatio, setLockRatio] = useState<boolean>(true);
  const [zoom, setZoom] = useState<number>(1);
  const [offset, setOffset] = useState<{ x: number; y: number }>({ x: 0, y: 0 });
  const [rotation, setRotation] = useState<number>(0); // 0, 90, 180, 270
  const [flipX, setFlipX] = useState<boolean>(false);
  const [brightness, setBrightness] = useState<number>(100);
  const [contrast, setContrast] = useState<number>(100);
  const [saturation, setSaturation] = useState<number>(100);
  const [background, setBackground] = useState<'transparent' | 'white'>(defaultBackground);
  const [exporting, setExporting] = useState(false);

  const canvasRef = useRef<HTMLCanvasElement>(null);
  const dragStateRef = useRef<{
    dragging: boolean;
    startX: number;
    startY: number;
    origX: number;
    origY: number;
  }>({ dragging: false, startX: 0, startY: 0, origX: 0, origY: 0 });

  useEffect(() => {
    setAspect(defaultAspect);
    const preset = ASPECT_OPTIONS.find((a) => a.id === defaultAspect);
    if (preset?.width && preset?.height) {
      setCustomWidth(preset.width);
      setCustomHeight(preset.height);
    }
    setFramingMode('contain');
    setLockRatio(true);
    setBackground(defaultBackground);
    setZoom(1);
    setOffset({ x: 0, y: 0 });
    setRotation(0);
    setFlipX(false);
    setBrightness(100);
    setContrast(100);
    setSaturation(100);
    setLoadError(null);
  }, [file, imageUrl, defaultAspect, defaultBackground]);

  useEffect(() => {
    if (!file && !imageUrl) {
      setImgEl(null);
      return;
    }
    let objectUrl: string | null = null;
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      setImgEl(img);
      setLoadError(null);
    };
    img.onerror = () => {
      setLoadError(
        file
          ? 'Could not load image preview for cropping.'
          : 'Remote image host blocks canvas editing — upload a local file instead.'
      );
      setImgEl(null);
    };

    if (file) {
      objectUrl = URL.createObjectURL(file);
      img.src = objectUrl;
    } else if (imageUrl) {
      img.src = imageUrl;
    }

    return () => {
      if (objectUrl) URL.revokeObjectURL(objectUrl);
    };
  }, [file, imageUrl]);

  const getRotatedImageSize = useCallback(
    (img: HTMLImageElement | null, rotDeg = rotation) => {
      if (!img) return { rotW: 800, rotH: 800 };
      const isQuarterTurn = rotDeg % 180 !== 0;
      return {
        rotW: isQuarterTurn ? img.naturalHeight : img.naturalWidth,
        rotH: isQuarterTurn ? img.naturalWidth : img.naturalHeight,
      };
    },
    [rotation]
  );

  const getOutputDimensions = useCallback(
    (img: HTMLImageElement | null): { outW: number; outH: number } => {
      if (aspect === 'custom') {
        return {
          outW: clampDim(customWidth, 800),
          outH: clampDim(customHeight, 800),
        };
      }
      const preset = ASPECT_OPTIONS.find((a) => a.id === aspect);
      if (preset?.width && preset?.height) {
        return { outW: preset.width, outH: preset.height };
      }
      if (!img) return { outW: 800, outH: 800 };
      const { rotW, rotH } = getRotatedImageSize(img);
      const maxDim = 1400;
      const scale = Math.min(1, maxDim / Math.max(rotW, rotH));
      return {
        outW: Math.max(1, Math.round(rotW * scale)),
        outH: Math.max(1, Math.round(rotH * scale)),
      };
    },
    [aspect, customHeight, customWidth, getRotatedImageSize]
  );

  const getFrameDimensions = useCallback(
    (outW: number, outH: number): { frameW: number; frameH: number } => {
      const maxBox = 360;
      if (outW >= outH) {
        return { frameW: maxBox, frameH: Math.max(100, Math.round((maxBox * outH) / outW)) };
      }
      return { frameW: Math.max(100, Math.round((maxBox * outW) / outH)), frameH: maxBox };
    },
    []
  );

  const getFitScales = useCallback(
    (img: HTMLImageElement, frameW: number, frameH: number) => {
      const { rotW, rotH } = getRotatedImageSize(img);
      const coverScale = Math.max(frameW / rotW, frameH / rotH);
      const containScale = Math.min(frameW / rotW, frameH / rotH);
      return { coverScale, containScale, rotW, rotH };
    },
    [getRotatedImageSize]
  );

  // Keep zoom synced automatically when framingMode === 'contain' (whole image, no crop)
  useEffect(() => {
    if (!imgEl || framingMode !== 'contain') return;
    const { outW, outH } = getOutputDimensions(imgEl);
    const { frameW, frameH } = getFrameDimensions(outW, outH);
    const { coverScale, containScale } = getFitScales(imgEl, frameW, frameH);
    const fitZoom = Number((containScale / coverScale).toFixed(4));
    setZoom(fitZoom);
    setOffset({ x: 0, y: 0 });
  }, [imgEl, framingMode, aspect, customWidth, customHeight, rotation, getOutputDimensions, getFrameDimensions, getFitScales]);

  const clampOffset = useCallback(
    (
      rawOffset: { x: number; y: number },
      img: HTMLImageElement | null,
      targetZoom: number
    ): { x: number; y: number } => {
      if (!img) return rawOffset;
      const { outW, outH } = getOutputDimensions(img);
      const { frameW, frameH } = getFrameDimensions(outW, outH);
      const { coverScale, rotW, rotH } = getFitScales(img, frameW, frameH);
      const drawW = rotW * coverScale * targetZoom;
      const drawH = rotH * coverScale * targetZoom;
      const maxX = Math.abs(drawW - frameW) / 2;
      const maxY = Math.abs(drawH - frameH) / 2;
      return {
        x: Math.max(-maxX, Math.min(maxX, rawOffset.x)),
        y: Math.max(-maxY, Math.min(maxY, rawOffset.y)),
      };
    },
    [getFitScales, getFrameDimensions, getOutputDimensions]
  );

  const drawScene = useCallback(
    (
      ctx: CanvasRenderingContext2D,
      img: HTMLImageElement,
      targetW: number,
      targetH: number,
      scaleFactor: number,
      showGrid: boolean
    ) => {
      ctx.clearRect(0, 0, targetW, targetH);

      if (background === 'white') {
        ctx.fillStyle = '#FFFFFF';
        ctx.fillRect(0, 0, targetW, targetH);
      } else if (showGrid) {
        // Checkerboard indicator only in interactive preview (never exported)
        const tile = 14;
        for (let y = 0; y < targetH; y += tile) {
          for (let x = 0; x < targetW; x += tile) {
            ctx.fillStyle = ((x / tile + y / tile) | 0) % 2 === 0 ? '#F3F4F6' : '#E5E7EB';
            ctx.fillRect(x, y, tile, tile);
          }
        }
      }

      const { outW, outH } = getOutputDimensions(img);
      const { frameW, frameH } = getFrameDimensions(outW, outH);
      const { coverScale } = getFitScales(img, frameW, frameH);
      const drawScale = coverScale * zoom * scaleFactor;

      ctx.save();
      ctx.translate(targetW / 2 + offset.x * scaleFactor, targetH / 2 + offset.y * scaleFactor);
      ctx.rotate((rotation * Math.PI) / 180);
      ctx.scale(flipX ? -1 : 1, 1);
      ctx.filter = `brightness(${brightness}%) contrast(${contrast}%) saturate(${saturation}%)`;

      const drawW = img.naturalWidth * drawScale;
      const drawH = img.naturalHeight * drawScale;
      ctx.drawImage(img, -drawW / 2, -drawH / 2, drawW, drawH);
      ctx.restore();

      if (showGrid) {
        ctx.save();
        ctx.strokeStyle = 'rgba(184, 151, 108, 0.45)';
        ctx.lineWidth = 1;
        for (let i = 1; i <= 2; i++) {
          const x = Math.round((targetW * i) / 3) + 0.5;
          const y = Math.round((targetH * i) / 3) + 0.5;
          ctx.beginPath();
          ctx.moveTo(x, 0);
          ctx.lineTo(x, targetH);
          ctx.stroke();
          ctx.beginPath();
          ctx.moveTo(0, y);
          ctx.lineTo(targetW, y);
          ctx.stroke();
        }
        ctx.restore();
      }
    },
    [
      background,
      brightness,
      contrast,
      flipX,
      getFitScales,
      getFrameDimensions,
      getOutputDimensions,
      offset.x,
      offset.y,
      rotation,
      saturation,
      zoom,
    ]
  );

  useEffect(() => {
    if (!imgEl || !canvasRef.current) return;
    const { outW, outH } = getOutputDimensions(imgEl);
    const { frameW, frameH } = getFrameDimensions(outW, outH);
    const dpr = typeof window !== 'undefined' ? window.devicePixelRatio || 1 : 1;
    const canvas = canvasRef.current;
    canvas.width = Math.round(frameW * dpr);
    canvas.height = Math.round(frameH * dpr);
    canvas.style.width = `${frameW}px`;
    canvas.style.height = `${frameH}px`;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    drawScene(ctx, imgEl, frameW, frameH, 1, true);
  }, [drawScene, getFrameDimensions, getOutputDimensions, imgEl]);

  if ((!file && !imageUrl) || typeof document === 'undefined') return null;

  const { outW, outH } = getOutputDimensions(imgEl);
  const { frameW, frameH } = getFrameDimensions(outW, outH);

  const handleSelectPreset = (opt: (typeof ASPECT_OPTIONS)[number]) => {
    setAspect(opt.id);
    setOffset({ x: 0, y: 0 });
    if (opt.width && opt.height) {
      setCustomWidth(opt.width);
      setCustomHeight(opt.height);
    } else if (opt.id === 'custom' && imgEl) {
      const { rotW, rotH } = getRotatedImageSize(imgEl);
      const targetW = clampDim(customWidth, 800);
      setCustomWidth(targetW);
      if (lockRatio) {
        setCustomHeight(clampDim((targetW * rotH) / rotW, targetW));
      }
    } else if (opt.id === 'original' && imgEl) {
      const { rotW, rotH } = getRotatedImageSize(imgEl);
      const scale = Math.min(1, 1400 / Math.max(rotW, rotH));
      setCustomWidth(Math.max(1, Math.round(rotW * scale)));
      setCustomHeight(Math.max(1, Math.round(rotH * scale)));
    }
  };

  const handleManualWidthChange = (rawVal: string) => {
    const parsed = parseInt(rawVal, 10);
    if (Number.isNaN(parsed)) return;
    const nextW = clampDim(parsed, customWidth);
    setAspect('custom');
    setCustomWidth(nextW);
    if (lockRatio && imgEl) {
      const { rotW, rotH } = getRotatedImageSize(imgEl);
      setCustomHeight(clampDim((nextW * rotH) / rotW, nextW));
    }
  };

  const handleManualHeightChange = (rawVal: string) => {
    const parsed = parseInt(rawVal, 10);
    if (Number.isNaN(parsed)) return;
    const nextH = clampDim(parsed, customHeight);
    setAspect('custom');
    setCustomHeight(nextH);
    if (lockRatio && imgEl) {
      const { rotW, rotH } = getRotatedImageSize(imgEl);
      setCustomWidth(clampDim((nextH * rotW) / rotH, nextH));
    }
  };

  const handleSnapToImageRatio = () => {
    if (!imgEl) return;
    const { rotW, rotH } = getRotatedImageSize(imgEl);
    const targetW = clampDim(outW, 800);
    setAspect('custom');
    setLockRatio(true);
    setCustomWidth(targetW);
    setCustomHeight(clampDim((targetW * rotH) / rotW, targetW));
    setFramingMode('contain');
    setOffset({ x: 0, y: 0 });
  };

  const handleFitContain = () => {
    setFramingMode('contain');
    setBackground('transparent');
    if (!imgEl) return;
    const { coverScale, containScale } = getFitScales(imgEl, frameW, frameH);
    setZoom(Number((containScale / coverScale).toFixed(4)));
    setOffset({ x: 0, y: 0 });
  };

  const handleFillCover = () => {
    setFramingMode('cover');
    setZoom(1);
    setOffset({ x: 0, y: 0 });
  };

  const handleResetAll = () => {
    setFramingMode('contain');
    setOffset({ x: 0, y: 0 });
    setRotation(0);
    setFlipX(false);
    setBrightness(100);
    setContrast(100);
    setSaturation(100);
    setBackground('transparent');
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    dragStateRef.current = {
      dragging: true,
      startX: e.clientX,
      startY: e.clientY,
      origX: offset.x,
      origY: offset.y,
    };
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!dragStateRef.current.dragging) return;
    const raw = {
      x: dragStateRef.current.origX + (e.clientX - dragStateRef.current.startX),
      y: dragStateRef.current.origY + (e.clientY - dragStateRef.current.startY),
    };
    setOffset(clampOffset(raw, imgEl, zoom));
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLCanvasElement>) => {
    dragStateRef.current.dragging = false;
    if (e.currentTarget.hasPointerCapture(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId);
    }
  };

  const handleApplyCrop = async () => {
    if (!imgEl) return;
    setExporting(true);
    try {
      const exportCanvas = document.createElement('canvas');
      exportCanvas.width = outW;
      exportCanvas.height = outH;
      const ctx = exportCanvas.getContext('2d');
      if (!ctx) throw new Error('Canvas export unavailable');

      const scaleFactor = outW / frameW;
      drawScene(ctx, imgEl, outW, outH, scaleFactor, false);

      const { coverScale, rotW, rotH } = getFitScales(imgEl, frameW, frameH);
      const fillsFrame =
        rotW * coverScale * zoom >= frameW - 0.5 && rotH * coverScale * zoom >= frameH - 0.5;
      const sourceIsOpaqueJpeg =
        file?.type === 'image/jpeg' ||
        (!file && /\.(jpe?g)(?:[?#].*)?$/i.test(imageUrl || ''));
      const exportAsJpg = background === 'white' || (fillsFrame && sourceIsOpaqueJpeg);

      const mimeType = exportAsJpg ? 'image/jpeg' : 'image/png';
      const ext = exportAsJpg ? '.jpg' : '.png';
      const rawName = (file?.name || fileNameHint || 'image').replace(/\.[^/.]+$/, '');
      const cleanBase = rawName.replace(/[^a-zA-Z0-9_-]/g, '_').slice(0, 40) || 'image';

      const blob = await new Promise<Blob>((resolve, reject) => {
        exportCanvas.toBlob(
          (result) => (result ? resolve(result) : reject(new Error('Failed to encode resized image'))),
          mimeType,
          exportAsJpg ? 0.92 : undefined
        );
      });

      const croppedFile = new File([blob], `${cleanBase}${ext}`, { type: mimeType });
      onConfirm(croppedFile);
    } catch (err: any) {
      setLoadError(err?.message || 'Unable to export resized image.');
    } finally {
      setExporting(false);
    }
  };

  return createPortal(
    <div
      className="!mt-0 fixed inset-0 flex items-center justify-center p-3 sm:p-6 bg-[#000731]/75 backdrop-blur-sm"
      style={{ zIndex: 10050 }}
      role="dialog"
      aria-modal="true"
    >
      <div className="bg-white w-full max-w-4xl rounded-sm shadow-2xl border border-[#B8976C]/35 overflow-hidden flex flex-col max-h-[94vh]">
        {/* Header */}
        <div className="px-5 py-3.5 bg-[#000731] text-white flex items-center justify-between flex-shrink-0">
          <div>
            <h3 className="font-serif text-base sm:text-lg font-bold tracking-wide">
              Resize, Crop &amp; Adjust Image
            </h3>
            <p className="text-[0.68rem] text-[#CBD5E1]">
              {framingMode === 'contain'
                ? 'Whole Image mode — resized cleanly without cutting'
                : 'Fill & Crop mode — drag to frame'}
              {' '}&bull; Output: {outW}×{outH}px
            </p>
          </div>
          <button
            type="button"
            onClick={onCancel}
            className="text-white/75 hover:text-white p-1"
            aria-label="Close crop modal"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        <div className="p-4 sm:p-5 overflow-y-auto grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          {/* Left: Interactive Crop/Resize Canvas */}
          <div className="lg:col-span-7 flex flex-col items-center justify-center bg-[#FAF8F5] border border-[#000731]/10 rounded p-4 min-h-[340px]">
            {loadError ? (
              <div className="text-xs text-rose-700 bg-rose-50 border border-rose-200 px-3 py-2 rounded">
                {loadError}
              </div>
            ) : !imgEl ? (
              <div className="text-xs text-[#8E909A]">Loading image editor...</div>
            ) : (
              <>
                <div className="border-2 border-[#B8976C] shadow-md rounded-xs overflow-hidden">
                  <canvas
                    ref={canvasRef}
                    onPointerDown={handlePointerDown}
                    onPointerMove={handlePointerMove}
                    onPointerUp={handlePointerUp}
                    onPointerCancel={handlePointerUp}
                    className="block cursor-grab active:cursor-grabbing touch-none select-none"
                  />
                </div>
                <span className="mt-2.5 text-[0.68rem] text-[#5A5D6B]">
                  Original: {imgEl.naturalWidth}×{imgEl.naturalHeight}px &bull; Output: {outW}×{outH}px
                </span>
              </>
            )}
          </div>

          {/* Right: Controls */}
          <div className="lg:col-span-5 space-y-3.5 text-xs">
            {/* Framing Mode Toggle */}
            <div>
              <label className="block text-[0.68rem] font-bold uppercase tracking-wider text-[#000731] mb-1.5">
                Resize Mode
              </label>
              <div className="grid grid-cols-2 gap-1.5">
                <button
                  type="button"
                  onClick={handleFitContain}
                  className={`inline-flex items-center justify-center gap-1.5 px-2.5 py-2 rounded border text-[0.68rem] font-semibold transition-colors ${
                    framingMode === 'contain'
                      ? 'bg-[#000731] text-white border-[#000731]'
                      : 'bg-white text-[#000731] border-[#000731]/15 hover:bg-[#FAF8F5]'
                  }`}
                >
                  <Minimize2 className="w-3.5 h-3.5" />
                  <span>Whole Image (No Crop)</span>
                </button>
                <button
                  type="button"
                  onClick={handleFillCover}
                  className={`inline-flex items-center justify-center gap-1.5 px-2.5 py-2 rounded border text-[0.68rem] font-semibold transition-colors ${
                    framingMode === 'cover'
                      ? 'bg-[#000731] text-white border-[#000731]'
                      : 'bg-white text-[#000731] border-[#000731]/15 hover:bg-[#FAF8F5]'
                  }`}
                >
                  <Maximize2 className="w-3.5 h-3.5" />
                  <span>Fill &amp; Crop</span>
                </button>
              </div>
            </div>

            {/* Aspect Ratio Presets */}
            <div>
              <label className="block text-[0.68rem] font-bold uppercase tracking-wider text-[#000731] mb-1.5">
                Aspect Ratio &amp; Output Size
              </label>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-1.5">
                {ASPECT_OPTIONS.map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => handleSelectPreset(opt)}
                    className={`px-2 py-1.5 rounded border text-left transition-colors ${
                      aspect === opt.id
                        ? 'bg-[#000731] text-white border-[#000731]'
                        : 'bg-white text-[#000731] border-[#000731]/15 hover:bg-[#FAF8F5]'
                    }`}
                  >
                    <div className="font-semibold text-[0.68rem] leading-tight">{opt.label}</div>
                    <div
                      className={`text-[0.6rem] ${
                        aspect === opt.id ? 'text-[#B8976C]' : 'text-[#8E909A]'
                      }`}
                    >
                      {opt.sublabel}
                    </div>
                  </button>
                ))}
              </div>
            </div>

            {/* Manual Resize Inputs */}
            <div className="bg-[#FAF8F5] p-3 rounded border border-[#000731]/10 space-y-2">
              <div className="flex items-center justify-between gap-2">
                <span className="text-[0.68rem] font-bold uppercase tracking-wider text-[#000731]">
                  Manual Resize (px)
                </span>
                <button
                  type="button"
                  onClick={handleSnapToImageRatio}
                  className="text-[0.64rem] font-semibold text-[#8C6D46] hover:text-[#000731] underline"
                  title="Resize canvas height to match image's exact ratio with zero empty space"
                >
                  Match Image Ratio (No Margins)
                </button>
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-[0.62rem] text-[#5A5D6B] mb-0.5">Width (px)</label>
                  <input
                    type="number"
                    min={32}
                    max={4000}
                    value={aspect === 'custom' ? customWidth : outW}
                    onChange={(e) => handleManualWidthChange(e.target.value)}
                    className="w-full px-2.5 py-1.5 text-xs font-mono border border-[#000731]/15 rounded bg-white"
                  />
                </div>
                <div>
                  <label className="block text-[0.62rem] text-[#5A5D6B] mb-0.5">Height (px)</label>
                  <input
                    type="number"
                    min={32}
                    max={4000}
                    value={aspect === 'custom' ? customHeight : outH}
                    onChange={(e) => handleManualHeightChange(e.target.value)}
                    className="w-full px-2.5 py-1.5 text-xs font-mono border border-[#000731]/15 rounded bg-white"
                  />
                </div>
              </div>
              <label className="flex items-center gap-1.5 text-[0.68rem] text-[#000731] cursor-pointer pt-0.5">
                <input
                  type="checkbox"
                  checked={lockRatio}
                  onChange={(e) => {
                    const nextLock = e.target.checked;
                    setLockRatio(nextLock);
                    if (nextLock && imgEl) {
                      const { rotW, rotH } = getRotatedImageSize(imgEl);
                      const baseW = clampDim(aspect === 'custom' ? customWidth : outW, 800);
                      setAspect('custom');
                      setCustomWidth(baseW);
                      setCustomHeight(clampDim((baseW * rotH) / rotW, baseW));
                    }
                  }}
                  className="accent-[#000731] w-3.5 h-3.5"
                />
                {lockRatio ? (
                  <Lock className="w-3 h-3 text-[#B8976C]" />
                ) : (
                  <Unlock className="w-3 h-3 text-[#8E909A]" />
                )}
                <span>Lock original image aspect ratio (no stretching/cutting)</span>
              </label>
            </div>

            {/* Zoom & Transform */}
            <div className="bg-[#FAF8F5] p-3 rounded border border-[#000731]/10 space-y-2.5">
              <div className="flex items-center justify-between">
                <span className="text-[0.68rem] font-bold uppercase tracking-wider text-[#000731]">
                  Zoom ({Math.round(zoom * 100)}%)
                </span>
              </div>
              <div className="flex items-center gap-2">
                <ZoomOut className="w-3.5 h-3.5 text-[#8E909A]" />
                <input
                  type="range"
                  min={0.25}
                  max={3}
                  step={0.02}
                  value={zoom}
                  onChange={(e) => {
                    const nextZoom = parseFloat(e.target.value);
                    setFramingMode('cover');
                    setZoom(nextZoom);
                    setOffset((prev) => clampOffset(prev, imgEl, nextZoom));
                  }}
                  className="flex-1 accent-[#000731]"
                />
                <ZoomIn className="w-3.5 h-3.5 text-[#8E909A]" />
              </div>

              <div className="flex items-center gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => setRotation((r) => (r + 90) % 360)}
                  className="flex-1 inline-flex items-center justify-center gap-1 px-2.5 py-1.5 bg-white border border-[#000731]/15 rounded text-[0.68rem] font-semibold hover:bg-gray-50"
                >
                  <RotateCw className="w-3.5 h-3.5" /> Rotate 90°
                </button>
                <button
                  type="button"
                  onClick={() => setFlipX((f) => !f)}
                  className={`flex-1 inline-flex items-center justify-center gap-1 px-2.5 py-1.5 border rounded text-[0.68rem] font-semibold ${
                    flipX
                      ? 'bg-[#000731] text-white border-[#000731]'
                      : 'bg-white text-[#000731] border-[#000731]/15 hover:bg-gray-50'
                  }`}
                >
                  <FlipHorizontal className="w-3.5 h-3.5" /> Flip
                </button>
                <button
                  type="button"
                  onClick={handleResetAll}
                  className="inline-flex items-center justify-center gap-1 px-2.5 py-1.5 bg-white border border-[#000731]/15 rounded text-[0.68rem] font-semibold text-[#5A5D6B] hover:text-[#000731]"
                  title="Reset all adjustments"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            {/* Color & Lighting Adjustments */}
            <div className="bg-[#FAF8F5] p-3 rounded border border-[#000731]/10 space-y-2">
              <div className="text-[0.68rem] font-bold uppercase tracking-wider text-[#000731]">
                Lighting &amp; Tone Adjustments
              </div>
              <div className="space-y-1.5">
                <div className="flex items-center gap-2">
                  <Sun className="w-3.5 h-3.5 text-[#B8976C] flex-shrink-0" />
                  <span className="w-16 text-[0.68rem] text-[#5A5D6B]">Brightness</span>
                  <input
                    type="range"
                    min={70}
                    max={130}
                    value={brightness}
                    onChange={(e) => setBrightness(Number(e.target.value))}
                    className="flex-1 accent-[#000731]"
                  />
                  <span className="w-9 text-right font-mono text-[0.65rem]">{brightness}%</span>
                </div>
                <div className="flex items-center gap-2">
                  <Contrast className="w-3.5 h-3.5 text-[#B8976C] flex-shrink-0" />
                  <span className="w-16 text-[0.68rem] text-[#5A5D6B]">Contrast</span>
                  <input
                    type="range"
                    min={70}
                    max={130}
                    value={contrast}
                    onChange={(e) => setContrast(Number(e.target.value))}
                    className="flex-1 accent-[#000731]"
                  />
                  <span className="w-9 text-right font-mono text-[0.65rem]">{contrast}%</span>
                </div>
                <div className="flex items-center gap-2">
                  <Droplets className="w-3.5 h-3.5 text-[#B8976C] flex-shrink-0" />
                  <span className="w-16 text-[0.68rem] text-[#5A5D6B]">Saturation</span>
                  <input
                    type="range"
                    min={50}
                    max={150}
                    value={saturation}
                    onChange={(e) => setSaturation(Number(e.target.value))}
                    className="flex-1 accent-[#000731]"
                  />
                  <span className="w-9 text-right font-mono text-[0.65rem]">{saturation}%</span>
                </div>
              </div>
            </div>

            {/* Background Fill */}
            <div>
              <label className="block text-[0.68rem] font-bold uppercase tracking-wider text-[#000731] mb-1.5">
                Canvas Background
              </label>
              <div className="grid grid-cols-2 gap-1.5">
                <button
                  type="button"
                  onClick={() => setBackground('transparent')}
                  className={`px-2.5 py-1.5 rounded border text-[0.68rem] font-semibold ${
                    background === 'transparent'
                      ? 'bg-[#000731] text-white border-[#000731]'
                      : 'bg-white text-[#000731] border-[#000731]/15'
                  }`}
                >
                  No Background (Transparent)
                </button>
                <button
                  type="button"
                  onClick={() => setBackground('white')}
                  className={`px-2.5 py-1.5 rounded border text-[0.68rem] font-semibold ${
                    background === 'white'
                      ? 'bg-[#000731] text-white border-[#000731]'
                      : 'bg-white text-[#000731] border-[#000731]/15'
                  }`}
                >
                  White Fill (.jpg)
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="px-5 py-3.5 bg-[#FAF8F5] border-t border-[#000731]/10 flex flex-wrap items-center justify-between gap-2 flex-shrink-0">
          <div>
            {file && onSkipCrop && (
              <button
                type="button"
                disabled={exporting}
                onClick={() => onSkipCrop(file)}
                className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-[#5A5D6B] hover:text-[#000731] border border-[#000731]/15 bg-white rounded-sm transition-colors"
              >
                <Upload className="w-3.5 h-3.5" />
                <span>Upload Original (No Crop)</span>
              </button>
            )}
          </div>
          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={onCancel}
              disabled={exporting}
              className="px-4 py-2 text-xs uppercase font-semibold text-[#5A5D6B] hover:text-[#000731] border border-[#000731]/15 bg-white rounded-sm transition-colors"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={handleApplyCrop}
              disabled={exporting || !imgEl}
              className="inline-flex items-center gap-1.5 bg-[#000731] hover:bg-[#B8976C] text-white px-5 py-2 text-xs uppercase font-bold tracking-wider rounded-sm transition-colors disabled:opacity-50 shadow-sm"
            >
              <Check className="w-3.5 h-3.5" />
              <span>{exporting ? 'Uploading...' : 'Apply & Upload'}</span>
            </button>
          </div>
        </div>
      </div>
    </div>,
    document.body
  );
}
