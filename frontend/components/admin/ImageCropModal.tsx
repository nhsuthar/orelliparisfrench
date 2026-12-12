'use client';

import { useState, useEffect, useRef, useCallback } from 'react';
import { createPortal } from 'react-dom';
import {
  X,
  RotateCw,
  FlipHorizontal,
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
  Move,
} from 'lucide-react';

export type CropAspectPreset =
  | 'free'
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

interface CropRect {
  x: number; // normalized 0..1 on rotated image
  y: number;
  w: number;
  h: number;
}

type DragHandle = 'move' | 'nw' | 'ne' | 'sw' | 'se' | 'n' | 's' | 'e' | 'w';

interface ImageCropModalProps {
  file: File | null;
  imageUrl?: string | null;
  fileNameHint?: string;
  defaultAspect?: CropAspectPreset;
  defaultBackground?: 'transparent' | 'white';
  onCancel: () => void;
  onSkipCrop?: (file: File) => void | Promise<void>;
  onConfirm: (croppedFile: File) => void | Promise<void>;
}

const ASPECT_OPTIONS: Array<{
  id: CropAspectPreset;
  label: string;
  sublabel: string;
  width?: number;
  height?: number;
  ratio?: number;
}> = [
  { id: 'free', label: 'Free Crop', sublabel: 'Drag any ratio' },
  { id: '1:1', label: '1:1 Square', sublabel: '800×800', width: 800, height: 800, ratio: 1 },
  { id: '1:1-500', label: '1:1 Compact', sublabel: '500×500', width: 500, height: 500, ratio: 1 },
  { id: '1:1-400', label: '1:1 Small', sublabel: '400×400', width: 400, height: 400, ratio: 1 },
  { id: '400:450', label: 'PDP Stack 2×', sublabel: '800×900', width: 800, height: 900, ratio: 8 / 9 },
  { id: '400:450-1x', label: 'PDP Stack 1×', sublabel: '400×450', width: 400, height: 450, ratio: 8 / 9 },
  { id: '4:5', label: '4:5 Editorial', sublabel: '800×1000', width: 800, height: 1000, ratio: 0.8 },
  { id: '4:5-600', label: '4:5 Compact', sublabel: '600×750', width: 600, height: 750, ratio: 0.8 },
  { id: '4:3-640', label: '4:3 Card', sublabel: '640×480', width: 640, height: 480, ratio: 4 / 3 },
  { id: '16:9', label: '16:9 Banner', sublabel: '1600×900', width: 1600, height: 900, ratio: 16 / 9 },
  { id: '16:9-960', label: '16:9 Small', sublabel: '960×540', width: 960, height: 540, ratio: 16 / 9 },
  { id: 'original', label: 'Original', sublabel: 'Auto ratio' },
  { id: 'custom', label: 'Custom Size', sublabel: 'Manual W × H' },
];

function clampDim(val: number, fallback = 800): number {
  if (!Number.isFinite(val)) return fallback;
  return Math.max(32, Math.min(4000, Math.round(val)));
}

function clamp01(n: number): number {
  return Math.max(0, Math.min(1, n));
}

function clampChannel(v: number): number {
  return v < 0 ? 0 : v > 255 ? 255 : v;
}

/** Applies brightness, contrast, and saturation directly to canvas RGBA pixels (alpha preserved). */
function applyPixelAdjustments(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  brightnessPct: number,
  contrastPct: number,
  saturationPct: number
) {
  if (brightnessPct === 100 && contrastPct === 100 && saturationPct === 100) return;

  const imgData = ctx.getImageData(0, 0, width, height);
  const d = imgData.data;
  const bFactor = brightnessPct / 100;
  const cFactor = contrastPct / 100;
  const sFactor = saturationPct / 100;

  for (let i = 0; i < d.length; i += 4) {
    if (d[i + 3] === 0) continue; // preserve transparent background pixels

    let r = d[i] * bFactor;
    let g = d[i + 1] * bFactor;
    let b = d[i + 2] * bFactor;

    r = (r - 128) * cFactor + 128;
    g = (g - 128) * cFactor + 128;
    b = (b - 128) * cFactor + 128;

    if (sFactor !== 1) {
      const lum = 0.2126 * r + 0.7152 * g + 0.0722 * b;
      r = lum + (r - lum) * sFactor;
      g = lum + (g - lum) * sFactor;
      b = lum + (b - lum) * sFactor;
    }

    d[i] = clampChannel(r);
    d[i + 1] = clampChannel(g);
    d[i + 2] = clampChannel(b);
  }

  ctx.putImageData(imgData, 0, 0);
}

/** Computes largest centered crop rect of a target pixel aspect ratio inside a rotW x rotH image. */
function makeCenteredAspectCrop(rotW: number, rotH: number, targetPixelRatio: number): CropRect {
  const imgRatio = rotW / rotH;
  if (imgRatio > targetPixelRatio) {
    // Image is wider than target -> full height, narrower width
    const w = clamp01(targetPixelRatio / imgRatio);
    return { x: (1 - w) / 2, y: 0, w, h: 1 };
  }
  // Image is taller than target -> full width, shorter height
  const h = clamp01(imgRatio / targetPixelRatio);
  return { x: 0, y: (1 - h) / 2, w: 1, h };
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
  const [resizeMode, setResizeMode] = useState<'whole' | 'crop'>('whole');
  const [crop, setCrop] = useState<CropRect>({ x: 0, y: 0, w: 1, h: 1 });
  const [lockCropRatio, setLockCropRatio] = useState<boolean>(true);
  const [lockResizeRatio, setLockResizeRatio] = useState<boolean>(true);
  const [widthInput, setWidthInput] = useState<string>('800');
  const [heightInput, setHeightInput] = useState<string>('800');
  const [rotation, setRotation] = useState<number>(0);
  const [flipX, setFlipX] = useState<boolean>(false);
  const [brightness, setBrightness] = useState<number>(100);
  const [contrast, setContrast] = useState<number>(100);
  const [saturation, setSaturation] = useState<number>(100);
  const [background, setBackground] = useState<'transparent' | 'white'>(defaultBackground);
  const [exporting, setExporting] = useState(false);

  const previewCanvasRef = useRef<HTMLCanvasElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const dragRef = useRef<{
    handle: DragHandle | null;
    startX: number;
    startY: number;
    startCrop: CropRect;
  }>({
    handle: null,
    startX: 0,
    startY: 0,
    startCrop: { x: 0, y: 0, w: 1, h: 1 },
  });

  useEffect(() => {
    setAspect(defaultAspect);
    const preset = ASPECT_OPTIONS.find((a) => a.id === defaultAspect);
    if (preset?.width && preset?.height) {
      setWidthInput(String(preset.width));
      setHeightInput(String(preset.height));
    }
    setResizeMode('whole');
    setCrop({ x: 0, y: 0, w: 1, h: 1 });
    setLockCropRatio(defaultAspect !== 'free');
    setLockResizeRatio(true);
    setBackground(defaultBackground);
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
          ? 'Could not load image preview for editing.'
          : 'Remote image host blocks canvas editing — upload a local file instead.'
      );
      setImgEl(null);
    };

    if (file) {
      objectUrl = URL.createObjectURL(file);
      img.src = objectUrl;
    } else if (imageUrl) {
      // Cache-bust same-origin relative URLs so browser doesn't reuse a non-CORS cached response
      const isRelative = imageUrl.startsWith('/');
      img.src = isRelative
        ? `${imageUrl}${imageUrl.includes('?') ? '&' : '?'}_cb=${Date.now()}`
        : imageUrl;
    }

    return () => {
      if (objectUrl) URL.revokeObjectURL(objectUrl);
    };
  }, [file, imageUrl]);

  const getRotatedSize = useCallback(
    (img: HTMLImageElement | null, rotDeg = rotation) => {
      if (!img) return { rotW: 800, rotH: 800 };
      const isQuarter = rotDeg % 180 !== 0;
      return {
        rotW: isQuarter ? img.naturalHeight : img.naturalWidth,
        rotH: isQuarter ? img.naturalWidth : img.naturalHeight,
      };
    },
    [rotation]
  );

  // Sync initial crop/dimensions once image loads if aspect is 'original'
  useEffect(() => {
    if (!imgEl) return;
    const { rotW, rotH } = getRotatedSize(imgEl);
    if (aspect === 'original') {
      const scale = Math.min(1, 1400 / Math.max(rotW, rotH));
      setWidthInput(String(Math.max(1, Math.round(rotW * scale))));
      setHeightInput(String(Math.max(1, Math.round(rotH * scale))));
    }
  }, [imgEl, aspect, getRotatedSize]);

  // Display stage dimensions (preserving exact rotated image ratio)
  const getStageDimensions = useCallback(
    (img: HTMLImageElement | null): { stageW: number; stageH: number } => {
      if (!img) return { stageW: 360, stageH: 360 };
      const { rotW, rotH } = getRotatedSize(img);
      const maxW = 420;
      const maxH = 360;
      const scale = Math.min(maxW / rotW, maxH / rotH);
      return {
        stageW: Math.max(120, Math.round(rotW * scale)),
        stageH: Math.max(120, Math.round(rotH * scale)),
      };
    },
    [getRotatedSize]
  );

  // Target output pixel dimensions
  const getOutputDimensions = useCallback(
    (img: HTMLImageElement | null): { outW: number; outH: number } => {
      if (aspect === 'custom' || aspect === 'free') {
        const w = clampDim(parseInt(widthInput, 10), 800);
        const h = clampDim(parseInt(heightInput, 10), 800);
        return { outW: w, outH: h };
      }
      const preset = ASPECT_OPTIONS.find((a) => a.id === aspect);
      if (preset?.width && preset?.height) {
        return { outW: preset.width, outH: preset.height };
      }
      if (!img) return { outW: 800, outH: 800 };
      const { rotW, rotH } = getRotatedSize(img);
      const selW = Math.max(1, Math.round(crop.w * rotW));
      const selH = Math.max(1, Math.round(crop.h * rotH));
      const scale = Math.min(1, 1400 / Math.max(selW, selH));
      return {
        outW: Math.max(1, Math.round(selW * scale)),
        outH: Math.max(1, Math.round(selH * scale)),
      };
    },
    [aspect, crop.h, crop.w, getRotatedSize, heightInput, widthInput]
  );

  // Render full rotated/flipped/adjusted image onto stage preview canvas
  useEffect(() => {
    if (!imgEl || !previewCanvasRef.current) return;
    const { stageW, stageH } = getStageDimensions(imgEl);
    const canvas = previewCanvasRef.current;
    canvas.width = stageW;
    canvas.height = stageH;
    canvas.style.width = `${stageW}px`;
    canvas.style.height = `${stageH}px`;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.clearRect(0, 0, stageW, stageH);

    // Subtle checkerboard behind transparent PNGs
    const tile = 12;
    for (let y = 0; y < stageH; y += tile) {
      for (let x = 0; x < stageW; x += tile) {
        ctx.fillStyle = ((x / tile + y / tile) | 0) % 2 === 0 ? '#F3F4F6' : '#E5E7EB';
        ctx.fillRect(x, y, tile, tile);
      }
    }

    const { rotW, rotH } = getRotatedSize(imgEl);
    const scale = stageW / rotW;

    ctx.save();
    ctx.translate(stageW / 2, stageH / 2);
    ctx.rotate((rotation * Math.PI) / 180);
    ctx.scale(flipX ? -1 : 1, 1);
    const drawW = imgEl.naturalWidth * scale;
    const drawH = imgEl.naturalHeight * scale;
    ctx.drawImage(imgEl, -drawW / 2, -drawH / 2, drawW, drawH);
    ctx.restore();

    applyPixelAdjustments(ctx, stageW, stageH, brightness, contrast, saturation);
    void rotH;
  }, [
    brightness,
    contrast,
    flipX,
    getRotatedSize,
    getStageDimensions,
    imgEl,
    rotation,
    saturation,
  ]);

  // Active aspect ratio lock for the crop box (in pixel ratio W/H)
  const getLockedCropPixelRatio = useCallback((): number | null => {
    if (!lockCropRatio || resizeMode === 'whole') return null;
    if (aspect === 'free') return null;
    if (aspect === 'original' && imgEl) {
      const { rotW, rotH } = getRotatedSize(imgEl);
      return rotW / rotH;
    }
    const preset = ASPECT_OPTIONS.find((a) => a.id === aspect);
    if (preset?.ratio) return preset.ratio;
    if (aspect === 'custom') {
      const w = clampDim(parseInt(widthInput, 10), 800);
      const h = clampDim(parseInt(heightInput, 10), 800);
      return w / h;
    }
    return null;
  }, [aspect, getRotatedSize, heightInput, imgEl, lockCropRatio, resizeMode, widthInput]);

  const handleSelectPreset = (opt: (typeof ASPECT_OPTIONS)[number]) => {
    setAspect(opt.id);
    if (!imgEl) return;
    const { rotW, rotH } = getRotatedSize(imgEl);

    if (opt.id === 'free') {
      setResizeMode('crop');
      setLockCropRatio(false);
      const selW = Math.max(32, Math.round(crop.w * rotW));
      const selH = Math.max(32, Math.round(crop.h * rotH));
      setWidthInput(String(selW));
      setHeightInput(String(selH));
      return;
    }

    if (opt.width && opt.height) {
      setWidthInput(String(opt.width));
      setHeightInput(String(opt.height));
      if (resizeMode === 'crop') {
        setLockCropRatio(true);
        setCrop(makeCenteredAspectCrop(rotW, rotH, opt.width / opt.height));
      } else {
        setCrop({ x: 0, y: 0, w: 1, h: 1 });
      }
      return;
    }

    if (opt.id === 'original') {
      const scale = Math.min(1, 1400 / Math.max(rotW, rotH));
      setWidthInput(String(Math.max(1, Math.round(rotW * scale))));
      setHeightInput(String(Math.max(1, Math.round(rotH * scale))));
      setCrop({ x: 0, y: 0, w: 1, h: 1 });
      return;
    }

    if (opt.id === 'custom') {
      const curW = clampDim(parseInt(widthInput, 10), 800);
      const curH = lockResizeRatio
        ? clampDim((curW * (crop.h * rotH)) / Math.max(1, crop.w * rotW), curW)
        : clampDim(parseInt(heightInput, 10), 800);
      setWidthInput(String(curW));
      setHeightInput(String(curH));
      if (resizeMode === 'crop' && lockCropRatio) {
        setCrop(makeCenteredAspectCrop(rotW, rotH, curW / curH));
      }
    }
  };

  const handleSetWholeMode = () => {
    setResizeMode('whole');
    setCrop({ x: 0, y: 0, w: 1, h: 1 });
    setBackground('transparent');
  };

  const handleSetCropMode = () => {
    setResizeMode('crop');
    if (!imgEl) return;
    const { rotW, rotH } = getRotatedSize(imgEl);
    const preset = ASPECT_OPTIONS.find((a) => a.id === aspect);
    const targetRatio =
      preset?.ratio ||
      (aspect === 'custom' && lockCropRatio
        ? clampDim(parseInt(widthInput, 10), 800) / clampDim(parseInt(heightInput, 10), 800)
        : null);
    if (targetRatio) {
      setCrop(makeCenteredAspectCrop(rotW, rotH, targetRatio));
    } else {
      // Slightly inset crop box so the draggable handles are immediately clear
      setCrop({ x: 0.06, y: 0.06, w: 0.88, h: 0.88 });
    }
  };

  const syncOutputSizeToCrop = (nextCrop: CropRect) => {
    if (!imgEl || (aspect !== 'free' && aspect !== 'original')) return;
    const { rotW, rotH } = getRotatedSize(imgEl);
    const selW = Math.max(32, Math.round(nextCrop.w * rotW));
    const selH = Math.max(32, Math.round(nextCrop.h * rotH));
    const scale = Math.min(1, 1400 / Math.max(selW, selH));
    setWidthInput(String(Math.max(32, Math.round(selW * scale))));
    setHeightInput(String(Math.max(32, Math.round(selH * scale))));
  };

  const startCropDrag = (handle: DragHandle, e: React.PointerEvent) => {
    e.stopPropagation();
    e.preventDefault();
    if (resizeMode === 'whole') {
      setResizeMode('crop');
    }
    dragRef.current = {
      handle,
      startX: e.clientX,
      startY: e.clientY,
      startCrop: { ...crop },
    };
  };

  useEffect(() => {
    const onPointerMove = (e: PointerEvent) => {
      const active = dragRef.current.handle;
      if (!active || !stageRef.current || !imgEl) return;

      const rect = stageRef.current.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return;

      const dx = (e.clientX - dragRef.current.startX) / rect.width;
      const dy = (e.clientY - dragRef.current.startY) / rect.height;
      const s = dragRef.current.startCrop;
      const minSize = 0.08;

      if (active === 'move') {
        const nx = Math.max(0, Math.min(1 - s.w, s.x + dx));
        const ny = Math.max(0, Math.min(1 - s.h, s.y + dy));
        const next = { x: nx, y: ny, w: s.w, h: s.h };
        setCrop(next);
        return;
      }

      let left = s.x;
      let top = s.y;
      let right = s.x + s.w;
      let bottom = s.y + s.h;

      if (active.includes('w')) left = Math.max(0, Math.min(right - minSize, s.x + dx));
      if (active.includes('e')) right = Math.min(1, Math.max(left + minSize, s.x + s.w + dx));
      if (active.includes('n')) top = Math.max(0, Math.min(bottom - minSize, s.y + dy));
      if (active.includes('s')) bottom = Math.min(1, Math.max(top + minSize, s.y + s.h + dy));

      const lockedPixelRatio = getLockedCropPixelRatio();
      if (lockedPixelRatio) {
        const { rotW, rotH } = getRotatedSize(imgEl);
        // Convert pixel ratio (W/H) into normalized ratio on stage: normRatio = (pixelRatio * rotH) / rotW
        const normRatio = (lockedPixelRatio * rotH) / rotW;

        let w = right - left;
        let h = bottom - top;

        if (active === 'n' || active === 's') {
          w = h * normRatio;
          const centerX = (left + right) / 2;
          left = centerX - w / 2;
          right = centerX + w / 2;
          if (left < 0) {
            left = 0;
            right = Math.min(1, w);
          }
          if (right > 1) {
            right = 1;
            left = Math.max(0, 1 - w);
          }
          w = right - left;
          h = w / normRatio;
          if (active === 'n') top = bottom - h;
          else bottom = top + h;
        } else {
          // Corner or E/W edge drives width -> compute height
          h = w / normRatio;
          if (active.includes('n')) {
            top = bottom - h;
            if (top < 0) {
              top = 0;
              h = bottom;
              w = h * normRatio;
              if (active.includes('w')) left = right - w;
              else right = left + w;
            }
          } else {
            bottom = top + h;
            if (bottom > 1) {
              bottom = 1;
              h = 1 - top;
              w = h * normRatio;
              if (active.includes('w')) left = right - w;
              else right = left + w;
            }
          }
        }
      }

      const next: CropRect = {
        x: clamp01(left),
        y: clamp01(top),
        w: Math.max(minSize, Math.min(1 - left, right - left)),
        h: Math.max(minSize, Math.min(1 - top, bottom - top)),
      };
      setCrop(next);
      syncOutputSizeToCrop(next);
    };

    const onPointerUp = () => {
      dragRef.current.handle = null;
    };

    window.addEventListener('pointermove', onPointerMove);
    window.addEventListener('pointerup', onPointerUp);
    window.addEventListener('pointercancel', onPointerUp);
    return () => {
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', onPointerUp);
      window.removeEventListener('pointercancel', onPointerUp);
    };
  });

  if ((!file && !imageUrl) || typeof document === 'undefined') return null;

  const { stageW, stageH } = getStageDimensions(imgEl);
  const { outW, outH } = getOutputDimensions(imgEl);
  const { rotW, rotH } = getRotatedSize(imgEl);
  const selectedPxW = Math.max(1, Math.round(crop.w * rotW));
  const selectedPxH = Math.max(1, Math.round(crop.h * rotH));

  const handleSnapToImageRatio = () => {
    if (!imgEl) return;
    const baseW = clampDim(parseInt(widthInput, 10), outW);
    const ratioH = clampDim((baseW * selectedPxH) / Math.max(1, selectedPxW), baseW);
    setAspect('custom');
    setLockResizeRatio(true);
    setWidthInput(String(baseW));
    setHeightInput(String(ratioH));
  };

  const handleWidthInputChange = (val: string) => {
    setAspect('custom');
    setWidthInput(val);
    const parsed = parseInt(val, 10);
    if (!Number.isNaN(parsed) && parsed > 0 && lockResizeRatio && imgEl) {
      const clampedW = clampDim(parsed, 800);
      const proportionalH = clampDim((clampedW * selectedPxH) / Math.max(1, selectedPxW), clampedW);
      setHeightInput(String(proportionalH));
    }
  };

  const handleHeightInputChange = (val: string) => {
    setAspect('custom');
    setHeightInput(val);
    const parsed = parseInt(val, 10);
    if (!Number.isNaN(parsed) && parsed > 0 && lockResizeRatio && imgEl) {
      const clampedH = clampDim(parsed, 800);
      const proportionalW = clampDim((clampedH * selectedPxW) / Math.max(1, selectedPxH), clampedH);
      setWidthInput(String(proportionalW));
    }
  };

  const handleBlurDimensions = () => {
    const w = clampDim(parseInt(widthInput, 10), 800);
    const h = clampDim(parseInt(heightInput, 10), 800);
    setWidthInput(String(w));
    setHeightInput(String(h));
  };

  const handleResetAll = () => {
    setRotation(0);
    setFlipX(false);
    setBrightness(100);
    setContrast(100);
    setSaturation(100);
    setBackground('transparent');
    setResizeMode('whole');
    setCrop({ x: 0, y: 0, w: 1, h: 1 });
  };

  const handleApplyAndUpload = async () => {
    if (!imgEl) return;
    setExporting(true);
    setLoadError(null);
    try {
      // 1. Render full rotated + flipped image onto offscreen canvas
      const sourceCanvas = document.createElement('canvas');
      sourceCanvas.width = rotW;
      sourceCanvas.height = rotH;
      const srcCtx = sourceCanvas.getContext('2d');
      if (!srcCtx) throw new Error('Canvas context unavailable.');

      srcCtx.save();
      srcCtx.translate(rotW / 2, rotH / 2);
      srcCtx.rotate((rotation * Math.PI) / 180);
      srcCtx.scale(flipX ? -1 : 1, 1);
      srcCtx.drawImage(
        imgEl,
        -imgEl.naturalWidth / 2,
        -imgEl.naturalHeight / 2,
        imgEl.naturalWidth,
        imgEl.naturalHeight
      );
      srcCtx.restore();

      // 2. Render cropped/resized region onto target output canvas
      const sx = Math.max(0, Math.round(crop.x * rotW));
      const sy = Math.max(0, Math.round(crop.y * rotH));
      const sw = Math.max(1, Math.min(rotW - sx, Math.round(crop.w * rotW)));
      const sh = Math.max(1, Math.min(rotH - sy, Math.round(crop.h * rotH)));

      const outCanvas = document.createElement('canvas');
      outCanvas.width = outW;
      outCanvas.height = outH;
      const outCtx = outCanvas.getContext('2d');
      if (!outCtx) throw new Error('Output canvas unavailable.');

      if (background === 'white') {
        outCtx.fillStyle = '#FFFFFF';
        outCtx.fillRect(0, 0, outW, outH);
      } else {
        outCtx.clearRect(0, 0, outW, outH);
      }

      let fillsEntireCanvas = true;
      if (resizeMode === 'whole') {
        const scale = Math.min(outW / sw, outH / sh);
        const dw = Math.round(sw * scale);
        const dh = Math.round(sh * scale);
        const dx = Math.round((outW - dw) / 2);
        const dy = Math.round((outH - dh) / 2);
        outCtx.drawImage(sourceCanvas, sx, sy, sw, sh, dx, dy, dw, dh);
        fillsEntireCanvas = dx <= 0 && dy <= 0 && dw >= outW && dh >= outH;
      } else {
        outCtx.drawImage(sourceCanvas, sx, sy, sw, sh, 0, 0, outW, outH);
      }

      // 3. Apply Brightness, Contrast, Saturation directly to output pixels
      applyPixelAdjustments(outCtx, outW, outH, brightness, contrast, saturation);

      const sourceIsOpaqueJpeg =
        file?.type === 'image/jpeg' ||
        (!file && /\.(jpe?g)(?:[?#].*)?$/i.test(imageUrl || ''));
      const exportAsJpg = background === 'white' || (fillsEntireCanvas && sourceIsOpaqueJpeg);

      const mimeType = exportAsJpg ? 'image/jpeg' : 'image/png';
      const ext = exportAsJpg ? '.jpg' : '.png';
      const rawName = (file?.name || fileNameHint || 'image').replace(/\.[^/.]+$/, '');
      const cleanBase = rawName.replace(/[^a-zA-Z0-9_-]/g, '_').slice(0, 40) || 'image';

      const blob = await new Promise<Blob>((resolve, reject) => {
        outCanvas.toBlob(
          (result) => (result ? resolve(result) : reject(new Error('Failed to encode edited image.'))),
          mimeType,
          exportAsJpg ? 0.92 : undefined
        );
      });

      const editedFile = new File([blob], `${cleanBase}${ext}`, { type: mimeType });
      await onConfirm(editedFile);
    } catch (err: any) {
      setLoadError(err?.message || 'Unable to apply edits and upload image.');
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
      <div className="bg-white w-full max-w-5xl rounded-sm shadow-2xl border border-[#B8976C]/35 overflow-hidden flex flex-col max-h-[94vh]">
        {/* Header */}
        <div className="px-5 py-3.5 bg-[#000731] text-white flex items-center justify-between flex-shrink-0">
          <div>
            <h3 className="font-serif text-base sm:text-lg font-bold tracking-wide">
              Resize, Crop &amp; Adjust Image
            </h3>
            <p className="text-[0.68rem] text-[#CBD5E1]">
              Drag the crop frame or corner handles directly on the image &bull; Output: {outW}×{outH}px
            </p>
          </div>
          <button
            type="button"
            onClick={onCancel}
            disabled={exporting}
            className="text-white/75 hover:text-white p-1 disabled:opacity-40"
            aria-label="Close image editor"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        <div className="p-4 sm:p-5 overflow-y-auto grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          {/* Left: Full Image + Draggable/Resizable Crop Frame */}
          <div className="lg:col-span-7 flex flex-col items-center justify-center bg-[#FAF8F5] border border-[#000731]/10 rounded p-4 min-h-[380px]">
            {loadError && (
              <div className="mb-3 w-full text-xs text-rose-700 bg-rose-50 border border-rose-200 px-3 py-2 rounded">
                {loadError}
              </div>
            )}
            {!imgEl ? (
              <div className="text-xs text-[#8E909A]">
                {loadError ? 'Preview unavailable' : 'Loading image editor...'}
              </div>
            ) : (
              <>
                <div
                  ref={stageRef}
                  className="relative select-none touch-none shadow-md border border-[#000731]/20 overflow-hidden"
                  style={{ width: `${stageW}px`, height: `${stageH}px` }}
                >
                  <canvas ref={previewCanvasRef} className="block" />

                  {/* Darkened Mask Outside Crop Frame */}
                  <div
                    className="absolute inset-0 pointer-events-none"
                    style={{
                      background: 'rgba(0, 7, 49, 0.52)',
                      clipPath: `polygon(
                        0% 0%, 100% 0%, 100% 100%, 0% 100%,
                        0% ${crop.y * 100}%,
                        ${crop.x * 100}% ${crop.y * 100}%,
                        ${crop.x * 100}% ${(crop.y + crop.h) * 100}%,
                        ${(crop.x + crop.w) * 100}% ${(crop.y + crop.h) * 100}%,
                        ${(crop.x + crop.w) * 100}% ${crop.y * 100}%,
                        0% ${crop.y * 100}%
                      )`,
                    }}
                  />

                  {/* Draggable & Resizable Crop Frame Box */}
                  <div
                    onPointerDown={(e) => startCropDrag('move', e)}
                    className="absolute border-2 border-[#B8976C] cursor-move touch-none"
                    style={{
                      left: `${crop.x * 100}%`,
                      top: `${crop.y * 100}%`,
                      width: `${crop.w * 100}%`,
                      height: `${crop.h * 100}%`,
                      boxShadow: '0 0 0 1px rgba(255,255,255,0.65) inset',
                    }}
                  >
                    {/* Rule of thirds lines */}
                    <div className="absolute inset-0 pointer-events-none">
                      <div className="absolute left-1/3 top-0 bottom-0 w-px bg-white/35" />
                      <div className="absolute left-2/3 top-0 bottom-0 w-px bg-white/35" />
                      <div className="absolute top-1/3 left-0 right-0 h-px bg-white/35" />
                      <div className="absolute top-2/3 left-0 right-0 h-px bg-white/35" />
                    </div>

                    {/* Center move badge */}
                    <div className="absolute inset-0 flex items-center justify-center pointer-events-none opacity-0 hover:opacity-100 transition-opacity">
                      <Move className="w-4 h-4 text-white drop-shadow" />
                    </div>

                    {/* 4 Corner Handles */}
                    <div
                      onPointerDown={(e) => startCropDrag('nw', e)}
                      className="absolute -top-1.5 -left-1.5 w-3.5 h-3.5 bg-[#000731] border-2 border-white rounded-xs cursor-nwse-resize"
                      title="Drag corner to resize crop frame"
                    />
                    <div
                      onPointerDown={(e) => startCropDrag('ne', e)}
                      className="absolute -top-1.5 -right-1.5 w-3.5 h-3.5 bg-[#000731] border-2 border-white rounded-xs cursor-nesw-resize"
                      title="Drag corner to resize crop frame"
                    />
                    <div
                      onPointerDown={(e) => startCropDrag('sw', e)}
                      className="absolute -bottom-1.5 -left-1.5 w-3.5 h-3.5 bg-[#000731] border-2 border-white rounded-xs cursor-nesw-resize"
                      title="Drag corner to resize crop frame"
                    />
                    <div
                      onPointerDown={(e) => startCropDrag('se', e)}
                      className="absolute -bottom-1.5 -right-1.5 w-3.5 h-3.5 bg-[#000731] border-2 border-white rounded-xs cursor-nwse-resize"
                      title="Drag corner to resize crop frame"
                    />

                    {/* 4 Edge Handles */}
                    <div
                      onPointerDown={(e) => startCropDrag('n', e)}
                      className="absolute -top-1 left-1/2 -translate-x-1/2 w-6 h-2 bg-[#B8976C] border border-white rounded-full cursor-ns-resize"
                    />
                    <div
                      onPointerDown={(e) => startCropDrag('s', e)}
                      className="absolute -bottom-1 left-1/2 -translate-x-1/2 w-6 h-2 bg-[#B8976C] border border-white rounded-full cursor-ns-resize"
                    />
                    <div
                      onPointerDown={(e) => startCropDrag('w', e)}
                      className="absolute top-1/2 -left-1 -translate-y-1/2 w-2 h-6 bg-[#B8976C] border border-white rounded-full cursor-ew-resize"
                    />
                    <div
                      onPointerDown={(e) => startCropDrag('e', e)}
                      className="absolute top-1/2 -right-1 -translate-y-1/2 w-2 h-6 bg-[#B8976C] border border-white rounded-full cursor-ew-resize"
                    />
                  </div>
                </div>

                <div className="mt-2.5 flex flex-wrap items-center justify-center gap-x-3 gap-y-1 text-[0.68rem] text-[#5A5D6B]">
                  <span>Original: {imgEl.naturalWidth}×{imgEl.naturalHeight}px</span>
                  <span>&bull;</span>
                  <span>Selection: {selectedPxW}×{selectedPxH}px</span>
                  <span>&bull;</span>
                  <span className="font-semibold text-[#000731]">Export: {outW}×{outH}px</span>
                </div>
              </>
            )}
          </div>

          {/* Right: Controls */}
          <div className="lg:col-span-5 space-y-3.5 text-xs">
            {/* Mode Toggle */}
            <div>
              <label className="block text-[0.68rem] font-bold uppercase tracking-wider text-[#000731] mb-1.5">
                Resize &amp; Crop Mode
              </label>
              <div className="grid grid-cols-2 gap-1.5">
                <button
                  type="button"
                  onClick={handleSetWholeMode}
                  className={`inline-flex items-center justify-center gap-1.5 px-2.5 py-2 rounded border text-[0.68rem] font-semibold transition-colors ${
                    resizeMode === 'whole'
                      ? 'bg-[#000731] text-white border-[#000731]'
                      : 'bg-white text-[#000731] border-[#000731]/15 hover:bg-[#FAF8F5]'
                  }`}
                >
                  <Minimize2 className="w-3.5 h-3.5" />
                  <span>Whole Image (No Crop)</span>
                </button>
                <button
                  type="button"
                  onClick={handleSetCropMode}
                  className={`inline-flex items-center justify-center gap-1.5 px-2.5 py-2 rounded border text-[0.68rem] font-semibold transition-colors ${
                    resizeMode === 'crop'
                      ? 'bg-[#000731] text-white border-[#000731]'
                      : 'bg-white text-[#000731] border-[#000731]/15 hover:bg-[#FAF8F5]'
                  }`}
                >
                  <Maximize2 className="w-3.5 h-3.5" />
                  <span>Crop Frame</span>
                </button>
              </div>
              {resizeMode === 'crop' && (
                <label className="flex items-center gap-1.5 text-[0.68rem] text-[#000731] cursor-pointer mt-1.5">
                  <input
                    type="checkbox"
                    checked={lockCropRatio}
                    onChange={(e) => {
                      const next = e.target.checked;
                      setLockCropRatio(next);
                      if (next && imgEl) {
                        const preset = ASPECT_OPTIONS.find((a) => a.id === aspect);
                        const ratio = preset?.ratio || outW / outH;
                        setCrop(makeCenteredAspectCrop(rotW, rotH, ratio));
                      }
                    }}
                    className="accent-[#000731] w-3.5 h-3.5"
                  />
                  <span>Lock crop frame to preset ratio</span>
                </label>
              )}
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
                  title="Match height to selection ratio with zero empty margins"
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
                    value={aspect === 'custom' || aspect === 'free' ? widthInput : outW}
                    onChange={(e) => handleWidthInputChange(e.target.value)}
                    onBlur={handleBlurDimensions}
                    className="w-full px-2.5 py-1.5 text-xs font-mono border border-[#000731]/15 rounded bg-white"
                  />
                </div>
                <div>
                  <label className="block text-[0.62rem] text-[#5A5D6B] mb-0.5">Height (px)</label>
                  <input
                    type="number"
                    min={32}
                    max={4000}
                    value={aspect === 'custom' || aspect === 'free' ? heightInput : outH}
                    onChange={(e) => handleHeightInputChange(e.target.value)}
                    onBlur={handleBlurDimensions}
                    className="w-full px-2.5 py-1.5 text-xs font-mono border border-[#000731]/15 rounded bg-white"
                  />
                </div>
              </div>
              <label className="flex items-center gap-1.5 text-[0.68rem] text-[#000731] cursor-pointer pt-0.5">
                <input
                  type="checkbox"
                  checked={lockResizeRatio}
                  onChange={(e) => {
                    const nextLock = e.target.checked;
                    setLockResizeRatio(nextLock);
                    if (nextLock && imgEl) {
                      const baseW = clampDim(parseInt(widthInput, 10), outW);
                      setAspect('custom');
                      setWidthInput(String(baseW));
                      setHeightInput(String(clampDim((baseW * selectedPxH) / Math.max(1, selectedPxW), baseW)));
                    }
                  }}
                  className="accent-[#000731] w-3.5 h-3.5"
                />
                {lockResizeRatio ? (
                  <Lock className="w-3 h-3 text-[#B8976C]" />
                ) : (
                  <Unlock className="w-3 h-3 text-[#8E909A]" />
                )}
                <span>Lock aspect ratio when resizing (no stretching)</span>
              </label>
            </div>

            {/* Rotate / Flip / Reset */}
            <div className="flex items-center gap-2">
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
                onClick={async () => {
                  setExporting(true);
                  try {
                    await onSkipCrop(file);
                  } catch (err: any) {
                    setLoadError(err?.message || 'Upload failed.');
                  } finally {
                    setExporting(false);
                  }
                }}
                className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-[#5A5D6B] hover:text-[#000731] border border-[#000731]/15 bg-white rounded-sm transition-colors disabled:opacity-50"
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
              className="px-4 py-2 text-xs uppercase font-semibold text-[#5A5D6B] hover:text-[#000731] border border-[#000731]/15 bg-white rounded-sm transition-colors disabled:opacity-50"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={handleApplyAndUpload}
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
