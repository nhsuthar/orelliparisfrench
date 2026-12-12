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
  | 'original';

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
];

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

  const getOutputDimensions = useCallback(
    (img: HTMLImageElement | null): { outW: number; outH: number } => {
      const preset = ASPECT_OPTIONS.find((a) => a.id === aspect);
      if (preset?.width && preset?.height) {
        return { outW: preset.width, outH: preset.height };
      }
      if (!img) return { outW: 800, outH: 800 };
      const isQuarterTurn = rotation % 180 !== 0;
      const natW = isQuarterTurn ? img.naturalHeight : img.naturalWidth;
      const natH = isQuarterTurn ? img.naturalWidth : img.naturalHeight;
      const maxDim = 1400;
      const scale = Math.min(1, maxDim / Math.max(natW, natH));
      return {
        outW: Math.max(1, Math.round(natW * scale)),
        outH: Math.max(1, Math.round(natH * scale)),
      };
    },
    [aspect, rotation]
  );

  const getFrameDimensions = useCallback(
    (outW: number, outH: number): { frameW: number; frameH: number } => {
      const maxBox = 360;
      if (outW >= outH) {
        return { frameW: maxBox, frameH: Math.max(140, Math.round((maxBox * outH) / outW)) };
      }
      return { frameW: Math.max(140, Math.round((maxBox * outW) / outH)), frameH: maxBox };
    },
    []
  );

  const getFitScales = useCallback(
    (img: HTMLImageElement, frameW: number, frameH: number) => {
      const isQuarterTurn = rotation % 180 !== 0;
      const rotW = isQuarterTurn ? img.naturalHeight : img.naturalWidth;
      const rotH = isQuarterTurn ? img.naturalWidth : img.naturalHeight;
      const coverScale = Math.max(frameW / rotW, frameH / rotH);
      const containScale = Math.min(frameW / rotW, frameH / rotH);
      return { coverScale, containScale, rotW, rotH };
    },
    [rotation]
  );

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
      const maxX = Math.max(0, (drawW - frameW) / 2);
      const maxY = Math.max(0, (drawH - frameH) / 2);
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

  const handleFitContain = () => {
    if (!imgEl) return;
    const { coverScale, containScale } = getFitScales(imgEl, frameW, frameH);
    setZoom(Number((containScale / coverScale).toFixed(3)));
    setOffset({ x: 0, y: 0 });
    setBackground('transparent');
  };

  const handleFillCover = () => {
    setZoom(1);
    setOffset({ x: 0, y: 0 });
  };

  const handleResetAll = () => {
    setZoom(1);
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

      // Keep full transparency (PNG) whenever background is transparent and either
      // source is PNG/WebP or zoomed out below 100%; export compact JPEG when opaque photo fills frame 100%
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
          (result) => (result ? resolve(result) : reject(new Error('Failed to encode cropped image'))),
          mimeType,
          exportAsJpg ? 0.92 : undefined
        );
      });

      const croppedFile = new File([blob], `${cleanBase}${ext}`, { type: mimeType });
      onConfirm(croppedFile);
    } catch (err: any) {
      setLoadError(err?.message || 'Unable to export cropped image.');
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
              Crop &amp; Adjust Image
            </h3>
            <p className="text-[0.68rem] text-[#CBD5E1]">
              Drag to position, zoom, rotate, or tune lighting &bull; Output: {outW}×{outH}px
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
          {/* Left: Interactive Crop Canvas */}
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
                  Drag image inside the frame to adjust framing
                </span>
              </>
            )}
          </div>

          {/* Right: Controls */}
          <div className="lg:col-span-5 space-y-4 text-xs">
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
                    onClick={() => {
                      setAspect(opt.id);
                      setOffset({ x: 0, y: 0 });
                    }}
                    className={`px-2.5 py-1.5 rounded border text-left transition-colors ${
                      aspect === opt.id
                        ? 'bg-[#000731] text-white border-[#000731]'
                        : 'bg-white text-[#000731] border-[#000731]/15 hover:bg-[#FAF8F5]'
                    }`}
                  >
                    <div className="font-semibold text-[0.7rem]">{opt.label}</div>
                    <div
                      className={`text-[0.62rem] ${
                        aspect === opt.id ? 'text-[#B8976C]' : 'text-[#8E909A]'
                      }`}
                    >
                      {opt.sublabel}
                    </div>
                  </button>
                ))}
              </div>
            </div>

            {/* Zoom & Quick Fit */}
            <div className="bg-[#FAF8F5] p-3 rounded border border-[#000731]/10 space-y-2.5">
              <div className="flex items-center justify-between">
                <span className="text-[0.68rem] font-bold uppercase tracking-wider text-[#000731]">
                  Zoom ({Math.round(zoom * 100)}%)
                </span>
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={handleFitContain}
                    className="inline-flex items-center gap-1 px-2 py-0.5 text-[0.65rem] font-semibold bg-white border border-[#000731]/15 rounded hover:bg-gray-50"
                    title="Fit whole image inside frame (transparent margins)"
                  >
                    <Minimize2 className="w-3 h-3" /> Fit
                  </button>
                  <button
                    type="button"
                    onClick={handleFillCover}
                    className="inline-flex items-center gap-1 px-2 py-0.5 text-[0.65rem] font-semibold bg-white border border-[#000731]/15 rounded hover:bg-gray-50"
                    title="Fill frame edge-to-edge (no background)"
                  >
                    <Maximize2 className="w-3 h-3" /> Fill
                  </button>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <ZoomOut className="w-3.5 h-3.5 text-[#8E909A]" />
                <input
                  type="range"
                  min={0.4}
                  max={3}
                  step={0.02}
                  value={zoom}
                  onChange={(e) => {
                    const nextZoom = parseFloat(e.target.value);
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
