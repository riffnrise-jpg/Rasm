import { useCallback, useEffect, useRef, useState } from 'react';
import { Camera, RefreshCw, Sparkles, Trash2, Upload, ZoomIn } from 'lucide-react';
import { DEFAULT_FACE_PHOTO } from '@/data/events';

interface FaceCropperProps {
  value?: string;
  onChange: (croppedDataUrl: string) => void;
  compact?: boolean;
}

const VIEW_SIZE = 224;
const OUT_SIZE = 512;

interface CropState {
  zoom: number;
  offsetX: number; // in preview px relative to center
  offsetY: number;
}

interface FaceDetectorLike {
  detect: (image: HTMLImageElement) => Promise<Array<{ boundingBox: DOMRectReadOnly }>>;
}

function clampOffsets(
  iw: number,
  ih: number,
  zoom: number,
  offsetX: number,
  offsetY: number
): { offsetX: number; offsetY: number } {
  const baseScale = Math.max(VIEW_SIZE / iw, VIEW_SIZE / ih);
  const rw = iw * baseScale * zoom;
  const rh = ih * baseScale * zoom;
  const maxX = Math.max(0, (rw - VIEW_SIZE) / 2);
  const maxY = Math.max(0, (rh - VIEW_SIZE) / 2);
  return {
    offsetX: Math.max(-maxX, Math.min(maxX, offsetX)),
    offsetY: Math.max(-maxY, Math.min(maxY, offsetY)),
  };
}

function renderCroppedFace(img: HTMLImageElement, crop: CropState): string {
  const iw = img.naturalWidth;
  const ih = img.naturalHeight;
  if (!iw || !ih) return '';

  const baseScale = Math.max(VIEW_SIZE / iw, VIEW_SIZE / ih);
  const rw = iw * baseScale * crop.zoom;
  const rh = ih * baseScale * crop.zoom;
  const ratio = OUT_SIZE / VIEW_SIZE;

  const canvas = document.createElement('canvas');
  canvas.width = OUT_SIZE;
  canvas.height = OUT_SIZE;
  const ctx = canvas.getContext('2d');
  if (!ctx) return '';

  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';
  ctx.clearRect(0, 0, OUT_SIZE, OUT_SIZE);

  // Export clean square face crop so circle, square, and rect frames clip cleanly with no black corners
  const dx = (OUT_SIZE - rw * ratio) / 2 + crop.offsetX * ratio;
  const dy = (OUT_SIZE - rh * ratio) / 2 + crop.offsetY * ratio;
  ctx.drawImage(img, dx, dy, rw * ratio, rh * ratio);

  return canvas.toDataURL('image/jpeg', 0.9);
}

export default function FaceCropper({ value, onChange, compact = false }: FaceCropperProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [rawImage, setRawImage] = useState<HTMLImageElement | null>(null);
  const [rawSrc, setRawSrc] = useState<string>('');
  const [crop, setCrop] = useState<CropState>({ zoom: 1.2, offsetX: 0, offsetY: 0 });
  const [autoDetected, setAutoDetected] = useState(false);
  const [dragging, setDragging] = useState(false);
  const dragStartRef = useRef<{ x: number; y: number; ox: number; oy: number } | null>(null);

  const commitCrop = useCallback(
    (img: HTMLImageElement, nextCrop: CropState) => {
      const clamped = clampOffsets(
        img.naturalWidth,
        img.naturalHeight,
        nextCrop.zoom,
        nextCrop.offsetX,
        nextCrop.offsetY
      );
      const finalCrop = { zoom: nextCrop.zoom, ...clamped };
      setCrop(finalCrop);
      const dataUrl = renderCroppedFace(img, finalCrop);
      if (dataUrl) onChange(dataUrl);
    },
    [onChange]
  );

  const computeInitialFaceCrop = useCallback(async (img: HTMLImageElement): Promise<{ crop: CropState; detected: boolean }> => {
    const iw = img.naturalWidth;
    const ih = img.naturalHeight;
    const baseScale = Math.max(VIEW_SIZE / iw, VIEW_SIZE / ih);

    // Attempt browser FaceDetector API when available
    const win = window as unknown as {
      FaceDetector?: new (opts?: { fastMode?: boolean; maxDetectedFaces?: number }) => FaceDetectorLike;
    };
    if (win.FaceDetector) {
      try {
        const detector = new win.FaceDetector({ fastMode: true, maxDetectedFaces: 1 });
        const faces = await detector.detect(img);
        if (faces.length > 0) {
          const box = faces[0].boundingBox;
          const faceSize = Math.max(box.width, box.height);
          // Target the detected face to occupy ~58% of the circular frame
          const desiredFacePx = VIEW_SIZE * 0.58;
          const rawZoom = desiredFacePx / (faceSize * baseScale);
          const zoom = Math.max(1.0, Math.min(3.2, rawZoom));
          const faceCenterX = box.x + box.width / 2;
          const faceCenterY = box.y + box.height / 2;
          const offsetX = (iw / 2 - faceCenterX) * baseScale * zoom;
          const offsetY = (ih / 2 - faceCenterY) * baseScale * zoom;
          const clamped = clampOffsets(iw, ih, zoom, offsetX, offsetY);
          return { crop: { zoom, ...clamped }, detected: true };
        }
      } catch {
        // Fallback smoothly to portrait auto-center below
      }
    }

    // Smart portrait fallback: slightly zoomed & nudged upper-center for faces
    const defaultZoom = 1.25;
    const clamped = clampOffsets(iw, ih, defaultZoom, 0, ih * baseScale * defaultZoom * 0.08);
    return { crop: { zoom: defaultZoom, ...clamped }, detected: false };
  }, []);

  const handleFile = (file: File | undefined) => {
    if (!file || !file.type.startsWith('image/')) return;
    const reader = new FileReader();
    reader.onload = () => {
      const url = typeof reader.result === 'string' ? reader.result : '';
      if (!url) return;
      const img = new Image();
      img.onload = async () => {
        setRawImage(img);
        setRawSrc(url);
        const { crop: initialCrop, detected } = await computeInitialFaceCrop(img);
        setAutoDetected(detected);
        commitCrop(img, initialCrop);
      };
      img.src = url;
    };
    reader.readAsDataURL(file);
  };

  useEffect(() => {
    // Allow clearing if parent resets value
    if (!value && rawSrc) {
      setRawImage(null);
      setRawSrc('');
      setAutoDetected(false);
    }
  }, [value, rawSrc]);

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!rawImage) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    setDragging(true);
    dragStartRef.current = {
      x: e.clientX,
      y: e.clientY,
      ox: crop.offsetX,
      oy: crop.offsetY,
    };
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!dragging || !dragStartRef.current || !rawImage) return;
    const dx = e.clientX - dragStartRef.current.x;
    const dy = e.clientY - dragStartRef.current.y;
    const clamped = clampOffsets(
      rawImage.naturalWidth,
      rawImage.naturalHeight,
      crop.zoom,
      dragStartRef.current.ox + dx,
      dragStartRef.current.oy + dy
    );
    setCrop((prev) => ({ ...prev, ...clamped }));
  };

  const handlePointerUp = () => {
    if (!dragging || !rawImage) return;
    setDragging(false);
    dragStartRef.current = null;
    commitCrop(rawImage, crop);
  };

  const handleZoomChange = (newZoom: number) => {
    if (!rawImage) return;
    commitCrop(rawImage, { ...crop, zoom: newZoom });
  };

  const handleAutoReset = async () => {
    if (!rawImage) return;
    const { crop: initialCrop, detected } = await computeInitialFaceCrop(rawImage);
    setAutoDetected(detected);
    commitCrop(rawImage, initialCrop);
  };

  const handleRemove = () => {
    setRawImage(null);
    setRawSrc('');
    setAutoDetected(false);
    onChange('');
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  // Compute CSS positioning for the live circular viewport
  let previewImgStyle: React.CSSProperties | undefined;
  if (rawImage && rawImage.naturalWidth && rawImage.naturalHeight) {
    const iw = rawImage.naturalWidth;
    const ih = rawImage.naturalHeight;
    const baseScale = Math.max(VIEW_SIZE / iw, VIEW_SIZE / ih);
    const rw = iw * baseScale * crop.zoom;
    const rh = ih * baseScale * crop.zoom;
    previewImgStyle = {
      width: `${rw}px`,
      height: `${rh}px`,
      left: `${(VIEW_SIZE - rw) / 2 + crop.offsetX}px`,
      top: `${(VIEW_SIZE - rh) / 2 + crop.offsetY}px`,
      maxWidth: 'none',
    };
  }

  return (
    <div className="space-y-4">
      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        onChange={(e) => handleFile(e.target.files?.[0])}
        className="hidden"
      />

      {!rawImage && !value ? (
        <button
          type="button"
          onClick={() => fileInputRef.current?.click()}
          onDragOver={(e) => e.preventDefault()}
          onDrop={(e) => {
            e.preventDefault();
            handleFile(e.dataTransfer.files?.[0]);
          }}
          className={`group flex w-full flex-col items-center justify-center rounded-2xl border border-dashed border-gold-400/40 bg-ink-900/50 text-center transition-all duration-300 hover:border-gold-300/80 hover:bg-ink-800/70 ${
            compact ? 'px-4 py-6' : 'px-6 py-12'
          }`}
        >
          <span className="flex h-14 w-14 items-center justify-center rounded-full border border-gold-400/40 bg-gold-400/10 text-gold-300 transition-transform duration-300 group-hover:scale-110">
            <Upload className="h-6 w-6" />
          </span>
          <span className="mt-4 font-display text-lg text-ivory-50">
            Upload a smiling portrait
          </span>
          <span className="mt-1 max-w-xs font-serif text-sm text-ivory-300/65">
            Click or drop any photo — we&apos;ll help you crop only the face into a golden circle.
          </span>
        </button>
      ) : !rawImage && value ? (
        /* Already cropped photo or default placeholder loaded from state */
        <div className="flex flex-col items-center gap-4 rounded-2xl border border-gold-400/30 bg-ink-900/50 p-6 text-center">
          <div className="relative h-32 w-32 overflow-hidden rounded-full border-2 border-gold-300 shadow-glow">
            <img src={value} alt="Face preview" className="h-full w-full object-cover" />
          </div>
          {value === DEFAULT_FACE_PHOTO ? (
            <>
              <p className="font-sans text-xs uppercase tracking-[0.2em] text-amber-200">
                Sample portrait shown
              </p>
              <p className="max-w-xs font-serif text-sm text-ivory-300/70">
                Upload a photo below to replace the sample portrait with the birthday person&apos;s face.
              </p>
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="btn-gold !px-5 !py-2.5 !text-xs"
              >
                <Upload className="h-3.5 w-3.5" /> Upload Their Photo
              </button>
            </>
          ) : (
            <>
              <p className="inline-flex items-center gap-1.5 font-sans text-xs uppercase tracking-[0.22em] text-gold-200">
                <Sparkles className="h-3.5 w-3.5" /> Face photo ready
              </p>
              <div className="flex flex-wrap items-center justify-center gap-3">
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="btn-ghost !px-4 !py-2 !text-xs"
                >
                  <Camera className="h-3.5 w-3.5" /> Change photo
                </button>
                <button
                  type="button"
                  onClick={handleRemove}
                  className="inline-flex items-center gap-1.5 rounded-full border border-ivory-100/15 px-4 py-2 font-sans text-xs text-ivory-300/70 transition-colors hover:border-red-400/50 hover:text-red-200"
                >
                  <Trash2 className="h-3.5 w-3.5" /> Remove
                </button>
              </div>
            </>
          )}
        </div>
      ) : (
        /* Interactive live circular face cropper */
        <div className="flex flex-col items-center gap-4 rounded-2xl border border-gold-400/30 bg-ink-900/55 p-6">
          <div className="flex items-center gap-2 text-center">
            <Sparkles className="h-3.5 w-3.5 text-gold-300" />
            <span className="font-sans text-[11px] uppercase tracking-[0.24em] text-gold-200">
              {autoDetected
                ? 'Face auto-centered — drag or zoom to fine-tune'
                : 'Drag & zoom so only the face fills the circle'}
            </span>
          </div>

          <div
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={handlePointerUp}
            onPointerCancel={handlePointerUp}
            style={{ width: VIEW_SIZE, height: VIEW_SIZE }}
            className={`relative select-none overflow-hidden rounded-full border-2 border-gold-300 bg-ink-800 shadow-glow touch-none ${
              dragging ? 'cursor-grabbing' : 'cursor-grab'
            }`}
          >
            {rawSrc && previewImgStyle && (
              <img
                src={rawSrc}
                alt="Adjust face crop"
                draggable={false}
                style={previewImgStyle}
                className="pointer-events-none absolute select-none"
              />
            )}
            {/* Subtle face alignment ring */}
            <div className="pointer-events-none absolute inset-3 rounded-full border border-dashed border-ivory-50/25" />
          </div>

          {/* Zoom slider */}
          <div className="flex w-full max-w-xs items-center gap-3 text-ivory-200">
            <ZoomIn className="h-4 w-4 text-gold-300" />
            <input
              type="range"
              aria-label="Zoom face photo"
              min="1"
              max="3.2"
              step="0.05"
              value={crop.zoom}
              onChange={(e) => handleZoomChange(Number(e.target.value))}
              className="h-1 flex-1 accent-gold-300"
            />
            <span className="w-10 text-right font-sans text-xs text-ivory-300/70">
              {crop.zoom.toFixed(1)}×
            </span>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-2.5 pt-1">
            <button
              type="button"
              onClick={() => void handleAutoReset()}
              className="btn-ghost !px-3.5 !py-2 !text-xs"
            >
              <RefreshCw className="h-3.5 w-3.5" /> Auto-center
            </button>
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="btn-ghost !px-3.5 !py-2 !text-xs"
            >
              <Camera className="h-3.5 w-3.5" /> Change photo
            </button>
            <button
              type="button"
              onClick={handleRemove}
              className="inline-flex items-center gap-1.5 rounded-full border border-ivory-100/15 px-3.5 py-2 font-sans text-xs text-ivory-300/70 transition-colors hover:border-red-400/50 hover:text-red-200"
            >
              <Trash2 className="h-3.5 w-3.5" /> Remove
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
