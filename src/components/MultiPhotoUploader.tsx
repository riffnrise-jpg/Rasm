import { useRef, useState } from 'react';
import { ArrowLeft, ArrowRight, Images, Loader2, ShieldCheck, Trash2, Upload } from 'lucide-react';
import { DEFAULT_REEL_PHOTOS } from '@/data/events';

interface MultiPhotoUploaderProps {
  value: string[];
  onChange: (photos: string[]) => void;
  min?: number;
  max?: number;
  compact?: boolean;
}

/**
 * Downscales large phone camera photos once on selection to max 1280px JPEG ObjectURLs
 * so 60fps Canvas preview & real-time video export stay silky-smooth in browser memory.
 */
async function compressImageToObjectUrl(file: File): Promise<string> {
  return new Promise((resolve) => {
    const rawUrl = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      const maxDim = 1280;
      const iw = img.naturalWidth;
      const ih = img.naturalHeight;
      const scale = Math.min(1, maxDim / Math.max(iw, ih));
      const tw = Math.max(1, Math.round(iw * scale));
      const th = Math.max(1, Math.round(ih * scale));

      const canvas = document.createElement('canvas');
      canvas.width = tw;
      canvas.height = th;
      const ctx = canvas.getContext('2d');
      if (!ctx) {
        resolve(rawUrl);
        return;
      }
      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = 'high';
      ctx.drawImage(img, 0, 0, tw, th);
      URL.revokeObjectURL(rawUrl);

      canvas.toBlob(
        (blob) => {
          if (blob) resolve(URL.createObjectURL(blob));
          else resolve('');
        },
        'image/jpeg',
        0.9
      );
    };
    img.onerror = () => {
      URL.revokeObjectURL(rawUrl);
      resolve('');
    };
    img.src = rawUrl;
  });
}

export default function MultiPhotoUploader({
  value,
  onChange,
  min = 5,
  max = 10,
  compact = false,
}: MultiPhotoUploaderProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [processing, setProcessing] = useState(false);

  const handleFiles = async (fileList: FileList | null) => {
    if (!fileList || fileList.length === 0) return;
    const validFiles = Array.from(fileList).filter((f) => f.type.startsWith('image/'));
    if (validFiles.length === 0) return;

    const remainingSlots = Math.max(0, max - value.length);
    const filesToAdd = validFiles.slice(0, remainingSlots || max);

    setProcessing(true);
    try {
      const urls = (await Promise.all(filesToAdd.map(compressImageToObjectUrl))).filter(Boolean);
      if (remainingSlots === 0) {
        onChange(urls.slice(0, max));
      } else {
        onChange([...value, ...urls].slice(0, max));
      }
    } finally {
      setProcessing(false);
      if (inputRef.current) inputRef.current.value = '';
    }
  };

  const removeAt = (index: number) => {
    onChange(value.filter((_, idx) => idx !== index));
  };

  const move = (index: number, delta: -1 | 1) => {
    const target = index + delta;
    if (target < 0 || target >= value.length) return;
    const next = [...value];
    [next[index], next[target]] = [next[target], next[index]];
    onChange(next);
  };

  const isSampleMode = value.length === 0;
  const displayPhotos = isSampleMode ? DEFAULT_REEL_PHOTOS : value;
  const needsMore = !isSampleMode && value.length < min;

  return (
    <div className="space-y-4">
      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        multiple
        onChange={(e) => void handleFiles(e.target.files)}
        className="hidden"
      />

      <div
        onDragOver={(e) => e.preventDefault()}
        onDrop={(e) => {
          e.preventDefault();
          void handleFiles(e.dataTransfer.files);
        }}
        className="rounded-2xl border border-dashed border-gold-400/40 bg-ink-900/50 p-5 text-center transition-colors hover:border-gold-300/75"
      >
        <div className="flex flex-col items-center gap-2.5 sm:flex-row sm:justify-between sm:text-left">
          <div className="flex items-center gap-3.5">
            <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full border border-gold-400/40 bg-gold-400/10 text-gold-300">
              {processing ? (
                <Loader2 className="h-5 w-5 animate-spin" />
              ) : (
                <Images className="h-5 w-5" />
              )}
            </span>
            <div>
              <p className="font-display text-lg text-ivory-50">
                {isSampleMode
                  ? `Showing ${DEFAULT_REEL_PHOTOS.length} sample celebration photos`
                  : `${value.length} of ${min}–${max} photos selected`}
              </p>
              <p className="font-serif text-sm text-ivory-300/65">
                {isSampleMode
                  ? `Upload ${min}–${max} photos to replace the samples with your beat-synced memories.`
                  : needsMore
                  ? `Please add at least ${min - value.length} more photo${min - value.length === 1 ? '' : 's'} (up to ${max}).`
                  : 'Your photos are synced to every beat cut. Drag/reorder below anytime.'}
              </p>
            </div>
          </div>

          <div className="flex shrink-0 flex-wrap items-center justify-center gap-2">
            {value.length < max && (
              <button
                type="button"
                disabled={processing}
                onClick={() => inputRef.current?.click()}
                className="btn-gold !px-4 !py-2.5 !text-xs"
              >
                <Upload className="h-3.5 w-3.5" />
                {isSampleMode ? `Upload ${min}–${max} Photos` : 'Add More'}
              </button>
            )}
            {!isSampleMode && (
              <button
                type="button"
                onClick={() => onChange([])}
                className="inline-flex items-center gap-1 rounded-full border border-ivory-100/15 px-3.5 py-2 font-sans text-xs text-ivory-300/70 transition-colors hover:border-red-400/50 hover:text-red-200"
              >
                <Trash2 className="h-3.5 w-3.5" /> Clear
              </button>
            )}
          </div>
        </div>

        {/* Thumbnail Grid */}
        <div
          className={`mt-4 grid gap-2.5 ${
            compact ? 'grid-cols-3 sm:grid-cols-5' : 'grid-cols-3 sm:grid-cols-5'
          }`}
        >
          {displayPhotos.map((src, idx) => (
            <div
              key={`${src}-${idx}`}
              className="group relative aspect-[3/4] overflow-hidden rounded-xl border border-gold-400/25 bg-ink-800"
            >
              <img
                src={src}
                alt={`Reel slide ${idx + 1}`}
                className={`h-full w-full object-cover ${isSampleMode ? 'opacity-80' : ''}`}
              />
              <span className="absolute left-1.5 top-1.5 rounded-full bg-ink-900/75 px-2 py-0.5 font-sans text-[10px] font-medium text-gold-200 backdrop-blur-sm">
                {isSampleMode ? `Sample ${idx + 1}` : `#${idx + 1}`}
              </span>

              {!isSampleMode && (
                <div className="absolute inset-x-1 bottom-1 flex items-center justify-between gap-1 opacity-0 transition-opacity duration-200 group-hover:opacity-100">
                  <div className="flex gap-1">
                    {idx > 0 && (
                      <button
                        type="button"
                        onClick={() => move(idx, -1)}
                        aria-label="Move photo earlier"
                        className="flex h-6 w-6 items-center justify-center rounded-full bg-ink-900/85 text-ivory-100 hover:text-gold-300"
                      >
                        <ArrowLeft className="h-3 w-3" />
                      </button>
                    )}
                    {idx < value.length - 1 && (
                      <button
                        type="button"
                        onClick={() => move(idx, 1)}
                        aria-label="Move photo later"
                        className="flex h-6 w-6 items-center justify-center rounded-full bg-ink-900/85 text-ivory-100 hover:text-gold-300"
                      >
                        <ArrowRight className="h-3 w-3" />
                      </button>
                    )}
                  </div>
                  <button
                    type="button"
                    onClick={() => removeAt(idx)}
                    aria-label="Remove photo"
                    className="flex h-6 w-6 items-center justify-center rounded-full bg-ink-900/85 text-red-200 hover:bg-red-900/80"
                  >
                    <Trash2 className="h-3 w-3" />
                  </button>
                </div>
              )}
            </div>
          ))}
        </div>

        <p className="mt-3 inline-flex items-center gap-1.5 font-sans text-[11px] text-ivory-300/50">
          <ShieldCheck className="h-3.5 w-3.5 text-gold-300/70" />
          Private in-browser editing — your photos are never uploaded or stored on any server.
        </p>
      </div>
    </div>
  );
}
