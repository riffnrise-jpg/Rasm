import { useCallback, useEffect, useRef, useState } from 'react';
import { Pause, Play, RotateCcw } from 'lucide-react';
import { drawFrame, loadTemplateFonts, preloadImage } from '@/engine/drawFrame';
import type { Template, TemplateData } from '@/templates/types';

interface Props {
  template: Template;
  data: TemplateData;
  themeId: string;
  showWatermark?: boolean;
  previewOnHover?: boolean;
  onTimeUpdate?: (time: number, duration: number) => void;
}

export default function TemplatePlayer({
  template,
  data,
  themeId,
  showWatermark = true,
  previewOnHover = false,
  onTimeUpdate,
}: Props) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const frameRef = useRef<number>();
  const initialDuration = template.duration ?? 10;
  const posterTarget = Math.min(template.posterTime, Math.max(0, initialDuration - 0.1));
  const currentTimeRef = useRef(previewOnHover ? posterTarget : 0);
  const onTimeUpdateRef = useRef(onTimeUpdate);
  const lastUiUpdateRef = useRef(0);
  const drawRef = useRef<(time: number, forceUi?: boolean) => void>(() => {});

  const [playing, setPlaying] = useState(!previewOnHover);
  const [pinnedPlay, setPinnedPlay] = useState(false);
  const [ready, setReady] = useState(false);
  const [hasVideo, setHasVideo] = useState(true);
  const [duration, setDuration] = useState(initialDuration);
  const [currentTime, setCurrentTime] = useState(previewOnHover ? posterTarget : 0);
  const playingRef = useRef(playing);
  playingRef.current = playing;

  const theme = template.themes.find((item) => item.id === themeId) ?? template.themes[0];

  useEffect(() => {
    onTimeUpdateRef.current = onTimeUpdate;
  }, [onTimeUpdate]);

  useEffect(() => {
    const src =
      typeof data.photo === 'string' && data.photo
        ? data.photo
        : template.hasPhoto
        ? '/placeholders/default-face.jpg'
        : '';
    if (src) {
      let active = true;
      void preloadImage(src).then(() => {
        if (active && ready) {
          drawRef.current(currentTimeRef.current, true);
        }
      });
      return () => {
        active = false;
      };
    }
  }, [data.photo, ready, template.hasPhoto]);

  useEffect(() => {
    let active = true;
    void loadTemplateFonts(template).then(() => {
      if (active) setReady(true);
    });
    return () => {
      active = false;
    };
  }, [template]);

  useEffect(() => {
    const canvas = canvasRef.current;
    const video = videoRef.current;
    if (!canvas || !ready) return;

    // Preview at half resolution; exports still use the template's full 1080x1920 canvas.
    canvas.width = Math.round(template.width * 0.5);
    canvas.height = Math.round(template.height * 0.5);

    const draw = (time: number, forceUi = false) => {
      const ctx = canvas.getContext('2d');
      if (ctx) drawFrame(ctx, template, data, theme, time, { showWatermark });
      currentTimeRef.current = time;
      if (forceUi || performance.now() - lastUiUpdateRef.current > 120) {
        lastUiUpdateRef.current = performance.now();
        setCurrentTime(time);
        onTimeUpdateRef.current?.(time, duration);
      }
    };
    drawRef.current = draw;

    // Always draw the current frame immediately (covers paused poster updates & live typing)
    const activeTime =
      video && hasVideo && Number.isFinite(video.currentTime) && video.readyState >= 1
        ? video.currentTime
        : currentTimeRef.current;
    draw(activeTime, true);

    if (!playing) {
      return;
    }

    const videoWithCallback = video as HTMLVideoElement & {
      requestVideoFrameCallback?: (
        callback: (now: number, metadata: { mediaTime: number }) => void
      ) => number;
      cancelVideoFrameCallback?: (handle: number) => void;
    };
    let videoFrameHandle: number | undefined;

    const tick = () => {
      const time =
        video && hasVideo && Number.isFinite(video.currentTime)
          ? video.currentTime
          : (performance.now() / 1000) % duration;
      draw(time);
      frameRef.current = requestAnimationFrame(tick);
    };

    const drawVideoFrame = (_now: number, metadata: { mediaTime: number }) => {
      draw(metadata.mediaTime);
      if (playingRef.current) {
        videoFrameHandle = videoWithCallback.requestVideoFrameCallback?.(drawVideoFrame);
      }
    };

    if (video && hasVideo && videoWithCallback.requestVideoFrameCallback) {
      videoFrameHandle = videoWithCallback.requestVideoFrameCallback(drawVideoFrame);
    } else {
      tick();
    }

    return () => {
      if (frameRef.current) cancelAnimationFrame(frameRef.current);
      if (videoFrameHandle !== undefined) {
        videoWithCallback.cancelVideoFrameCallback?.(videoFrameHandle);
      }
    };
  }, [data, duration, hasVideo, playing, ready, showWatermark, template, theme]);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;
    if (playing) {
      void video.play().catch(() => undefined);
    } else {
      video.pause();
    }
  }, [playing]);

  const seekTo = useCallback(
    (targetTime: number) => {
      const clamped = Math.max(0, Math.min(targetTime, duration));
      currentTimeRef.current = clamped;
      setCurrentTime(clamped);
      const video = videoRef.current;
      if (video && hasVideo) {
        video.currentTime = clamped;
      }
      drawRef.current(clamped, true);
    },
    [duration, hasVideo]
  );

  const handleMouseEnter = () => {
    if (!previewOnHover || pinnedPlay) return;
    seekTo(0);
    setPlaying(true);
  };

  const handleMouseLeave = () => {
    if (!previewOnHover || pinnedPlay) return;
    setPlaying(false);
    const target = Math.min(template.posterTime, Math.max(0, duration - 0.1));
    seekTo(target);
  };

  const handleOverlayPlayClick = () => {
    setPinnedPlay(true);
    seekTo(0);
    setPlaying(true);
  };

  const togglePlayButton = () => {
    if (playing) {
      setPinnedPlay(false);
      setPlaying(false);
    } else {
      const target = Math.min(template.posterTime, Math.max(0, duration - 0.1));
      if (previewOnHover && Math.abs(currentTimeRef.current - target) < 0.25) {
        seekTo(0);
      }
      setPinnedPlay(true);
      setPlaying(true);
    }
  };

  const replay = () => {
    setPinnedPlay(true);
    seekTo(0);
    setPlaying(true);
    if (videoRef.current && hasVideo) {
      void videoRef.current.play().catch(() => undefined);
    }
  };

  return (
    <div className="space-y-3">
      <div
        onMouseEnter={handleMouseEnter}
        onMouseLeave={handleMouseLeave}
        className="group relative mx-auto aspect-[9/16] w-full max-w-[390px] overflow-hidden rounded-[2rem] border border-gold-300/30 bg-[#83c8ce] shadow-glow-lg"
      >
        <div className="absolute inset-0 bg-[linear-gradient(160deg,#8ed9df_0%,#5eb7bd_45%,#1f727e_100%)]">
          <div className="absolute inset-0 animate-pulse bg-[radial-gradient(ellipse_at_25%_20%,rgba(255,255,255,.45),transparent_35%)]" />
        </div>
        <video
          ref={videoRef}
          src={template.videoSrc}
          muted
          playsInline
          loop
          preload="auto"
          className={`absolute inset-0 h-full w-full object-cover ${hasVideo ? 'opacity-100' : 'opacity-0'}`}
          onLoadedMetadata={(event) => {
            const vid = event.currentTarget;
            const realDuration = vid.duration || duration;
            setDuration(realDuration);
            if (previewOnHover && !playingRef.current) {
              const target = Math.min(template.posterTime, Math.max(0, realDuration - 0.1));
              vid.currentTime = target;
              currentTimeRef.current = target;
              setCurrentTime(target);
            }
          }}
          onSeeked={(event) => {
            if (!playingRef.current) {
              drawRef.current(event.currentTarget.currentTime, true);
            }
          }}
          onError={() => setHasVideo(false)}
        />
        <canvas ref={canvasRef} className="pointer-events-none absolute inset-0 h-full w-full" />

        {/* Transparent Play indicator shown when paused so users recognize it's an interactive video */}
        {ready && !playing && (
          <button
            type="button"
            onClick={handleOverlayPlayClick}
            aria-label={`Play preview of ${template.name}`}
            className="absolute inset-0 z-10 flex flex-col items-center justify-center bg-black/10 transition-colors duration-300 hover:bg-black/5 focus:outline-none"
          >
            <span className="flex h-16 w-16 items-center justify-center rounded-full border border-ivory-50/50 bg-ink-900/40 text-ivory-50 shadow-glow backdrop-blur-md transition-all duration-300 group-hover:scale-110 group-hover:border-gold-300/80 group-hover:bg-ink-900/60">
              <Play className="ml-0.5 h-7 w-7 fill-ivory-50/90 text-ivory-50" />
            </span>
            <span className="mt-3 rounded-full border border-ivory-50/20 bg-ink-900/45 px-3 py-1 font-sans text-[10px] uppercase tracking-[0.22em] text-ivory-100/90 backdrop-blur-sm">
              Hover or tap to play
            </span>
          </button>
        )}

        {!ready && (
          <div className="absolute inset-0 z-20 grid place-items-center bg-ink-900/60 font-sans text-xs uppercase tracking-[.25em] text-gold-200">
            Loading type
          </div>
        )}
      </div>

      <div className="flex items-center gap-3 text-ivory-300/70">
        <button
          aria-label={playing ? 'Pause preview' : 'Play preview'}
          onClick={togglePlayButton}
          className="btn-ghost !rounded-full !p-3"
        >
          {playing ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
        </button>
        <button aria-label="Replay preview" onClick={replay} className="btn-ghost !rounded-full !p-3">
          <RotateCcw className="h-4 w-4" />
        </button>
        <input
          aria-label="Preview timeline"
          type="range"
          min="0"
          max={duration}
          step="0.01"
          value={currentTime}
          onChange={(event) => {
            const value = Number(event.target.value);
            seekTo(value);
          }}
          className="h-1 flex-1 accent-gold-300"
        />
        <span className="whitespace-nowrap font-sans text-xs">
          {currentTime.toFixed(1)}s / {duration.toFixed(1)}s
        </span>
      </div>
    </div>
  );
}
