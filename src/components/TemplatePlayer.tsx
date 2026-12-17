import { useCallback, useEffect, useRef, useState } from 'react';
import { Pause, Play, RotateCcw, Volume2, VolumeX } from 'lucide-react';
import { drawFrame, loadTemplateFonts, preloadImage } from '@/engine/drawFrame';
import { resolveReelSchedule } from '@/engine/drawReel';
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
  const reel = template.reel;
  const reelSchedule = reel ? resolveReelSchedule(reel, data) : null;
  const videoRef = useRef<HTMLVideoElement>(null);
  const audioRef = useRef<HTMLAudioElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const frameRef = useRef<number>();
  const initialDuration = reelSchedule ? reelSchedule.totalDuration : (template.duration ?? 10);
  const posterTarget = Math.min(template.posterTime, Math.max(0, initialDuration - 0.1));
  const currentTimeRef = useRef(previewOnHover ? posterTarget : 0);
  const reelStartPerfRef = useRef(performance.now());
  const onTimeUpdateRef = useRef(onTimeUpdate);
  const lastUiUpdateRef = useRef(0);
  const drawRef = useRef<(time: number, forceUi?: boolean) => void>(() => {});

  const [playing, setPlaying] = useState(!previewOnHover);
  const [pinnedPlay, setPinnedPlay] = useState(false);
  const [muted, setMuted] = useState(false);
  const [ready, setReady] = useState(false);
  const [hasVideo, setHasVideo] = useState(true);
  const [duration, setDuration] = useState(initialDuration);
  const [currentTime, setCurrentTime] = useState(previewOnHover ? posterTarget : 0);
  const playingRef = useRef(playing);
  playingRef.current = playing;

  const theme = template.themes.find((item) => item.id === themeId) ?? template.themes[0];
  const reelDuration = reelSchedule?.totalDuration;

  useEffect(() => {
    if (reelDuration !== undefined) {
      setDuration(reelDuration);
      if (currentTimeRef.current >= reelDuration) {
        currentTimeRef.current = 0;
        setCurrentTime(0);
      }
    }
  }, [reelDuration]);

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
    const reelSrcs = reel
      ? Array.isArray(data.photos) && data.photos.length > 0
        ? data.photos
        : reel.defaultPhotos
      : [];
    const allSrcs = [...(src ? [src] : []), ...reelSrcs];

    if (allSrcs.length > 0) {
      let active = true;
      void Promise.all(allSrcs.map((item) => preloadImage(item))).then(() => {
        if (active && ready) {
          drawRef.current(currentTimeRef.current, true);
        }
      });
      return () => {
        active = false;
      };
    }
  }, [data.photo, data.photos, ready, reel, template.hasPhoto]);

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
    const audio = audioRef.current;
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

    const activeTime = reel
      ? currentTimeRef.current
      : video && hasVideo && Number.isFinite(video.currentTime) && video.readyState >= 1
      ? video.currentTime
      : currentTimeRef.current;
    draw(activeTime, true);

    if (!playing) {
      return;
    }

    if (reel) {
      const activeTotalDuration = reelDuration ?? reel.totalDuration;
      reelStartPerfRef.current = performance.now() - currentTimeRef.current * 1000;
      const tickReel = () => {
        let t =
          audio && !audio.paused && Number.isFinite(audio.currentTime)
            ? audio.currentTime
            : (performance.now() - reelStartPerfRef.current) / 1000;

        if (t >= activeTotalDuration) {
          t = 0;
          reelStartPerfRef.current = performance.now();
          if (audio) audio.currentTime = 0;
          if (video && hasVideo) {
            video.currentTime = 0;
            void video.play().catch(() => undefined);
          }
        }

        if (audio) {
          const fadeStart = activeTotalDuration - 0.85;
          audio.volume = t >= fadeStart ? Math.max(0, (activeTotalDuration - t) / 0.85) : 1;
        }

        if (video && hasVideo) {
          if (t < reel.introDuration) {
            if (video.paused) void video.play().catch(() => undefined);
            if (Math.abs(video.currentTime - t) > 0.35) {
              video.currentTime = t;
            }
          } else if (!video.paused) {
            video.pause();
          }
        }

        draw(t);
        frameRef.current = requestAnimationFrame(tickReel);
      };
      frameRef.current = requestAnimationFrame(tickReel);
      return () => {
        if (frameRef.current) cancelAnimationFrame(frameRef.current);
      };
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
  }, [data, duration, hasVideo, playing, ready, reel, reelDuration, showWatermark, template, theme]);

  useEffect(() => {
    const video = videoRef.current;
    const audio = audioRef.current;

    if (playing) {
      if (reel) {
        reelStartPerfRef.current = performance.now() - currentTimeRef.current * 1000;
        if (video && hasVideo && currentTimeRef.current < reel.introDuration) {
          void video.play().catch(() => undefined);
        }
        if (audio) {
          audio.currentTime = currentTimeRef.current;
          void audio.play().catch(() => {
            // Browser blocked unmuted hover autoplay — mute gracefully so beat preview continues
            audio.muted = true;
            setMuted(true);
            void audio.play().catch(() => undefined);
          });
        }
      } else if (video) {
        void video.play().catch(() => undefined);
      }
    } else {
      video?.pause();
      audio?.pause();
    }
  }, [hasVideo, playing, reel]);

  const seekTo = useCallback(
    (targetTime: number) => {
      const clamped = Math.max(0, Math.min(targetTime, duration));
      currentTimeRef.current = clamped;
      reelStartPerfRef.current = performance.now() - clamped * 1000;
      setCurrentTime(clamped);

      const video = videoRef.current;
      if (video && hasVideo) {
        const videoClamp = reel
          ? Math.min(clamped, Math.max(0, reel.introDuration - 0.08))
          : clamped;
        video.currentTime = videoClamp;
        if (reel && playingRef.current) {
          if (clamped < reel.introDuration && video.paused) {
            void video.play().catch(() => undefined);
          } else if (clamped >= reel.introDuration && !video.paused) {
            video.pause();
          }
        }
      }

      const audio = audioRef.current;
      if (audio && reel) {
        audio.currentTime = clamped;
      }

      drawRef.current(clamped, true);
    },
    [duration, hasVideo, reel]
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
    if (audioRef.current) {
      audioRef.current.muted = false;
      setMuted(false);
    }
    setPinnedPlay(true);
    seekTo(0);
    setPlaying(true);
  };

  const togglePlayButton = () => {
    if (playing) {
      setPinnedPlay(false);
      setPlaying(false);
    } else {
      if (audioRef.current) {
        audioRef.current.muted = false;
        setMuted(false);
      }
      const target = Math.min(template.posterTime, Math.max(0, duration - 0.1));
      if (previewOnHover && Math.abs(currentTimeRef.current - target) < 0.25) {
        seekTo(0);
      }
      setPinnedPlay(true);
      setPlaying(true);
    }
  };

  const toggleMute = () => {
    const next = !muted;
    setMuted(next);
    if (audioRef.current) {
      audioRef.current.muted = next;
    }
  };

  const replay = () => {
    if (audioRef.current) {
      audioRef.current.muted = false;
      setMuted(false);
    }
    setPinnedPlay(true);
    seekTo(0);
    setPlaying(true);
  };

  const showReelCanvas = !reel || currentTime >= reel.introDuration;

  return (
    <div className="space-y-3">
      <div
        onMouseEnter={handleMouseEnter}
        onMouseLeave={handleMouseLeave}
        className="group relative mx-auto aspect-[9/16] w-full max-w-[390px] overflow-hidden rounded-[2rem] border border-gold-300/30 bg-[#0a0606] shadow-glow-lg"
      >
        <div className="absolute inset-0 bg-[linear-gradient(160deg,#1e1012_0%,#14090a_50%,#0a0606_100%)]" />
        {reel?.audioSrc && (
          <audio ref={audioRef} src={reel.audioSrc} preload="auto" muted={muted} />
        )}
        <video
          ref={videoRef}
          src={template.videoSrc}
          muted
          playsInline
          loop={!reel}
          preload="auto"
          className={`absolute inset-0 h-full w-full object-cover transition-opacity duration-150 ${
            hasVideo && (!reel || currentTime < reel.introDuration) ? 'opacity-100' : 'opacity-0'
          }`}
          onLoadedMetadata={(event) => {
            const vid = event.currentTarget;
            if (!reel) {
              const realDuration = vid.duration || duration;
              setDuration(realDuration);
              if (previewOnHover && !playingRef.current) {
                const target = Math.min(template.posterTime, Math.max(0, realDuration - 0.1));
                vid.currentTime = target;
                currentTimeRef.current = target;
                setCurrentTime(target);
              }
            } else if (previewOnHover && !playingRef.current) {
              drawRef.current(currentTimeRef.current, true);
            }
          }}
          onSeeked={(event) => {
            if (!playingRef.current && !reel) {
              drawRef.current(event.currentTarget.currentTime, true);
            }
          }}
          onError={() => setHasVideo(false)}
        />
        <canvas
          ref={canvasRef}
          className={`pointer-events-none absolute inset-0 h-full w-full ${
            showReelCanvas ? 'opacity-100' : 'opacity-100'
          }`}
        />

        {/* Sound status hint if browser auto-muted hover playback */}
        {reel?.audioSrc && playing && muted && (
          <button
            type="button"
            onClick={toggleMute}
            className="absolute right-4 top-4 z-20 inline-flex items-center gap-1.5 rounded-full border border-gold-300/50 bg-ink-900/75 px-3 py-1.5 font-sans text-[10px] uppercase tracking-[0.2em] text-gold-200 backdrop-blur-md transition-colors hover:bg-ink-800"
          >
            <VolumeX className="h-3.5 w-3.5" /> Tap for sound
          </button>
        )}

        {/* Transparent Play indicator shown when paused so users recognize it's an interactive video */}
        {ready && !playing && (
          <button
            type="button"
            onClick={handleOverlayPlayClick}
            aria-label={`Play preview of ${template.name}`}
            className="absolute inset-0 z-10 flex flex-col items-center justify-center bg-black/15 transition-colors duration-300 hover:bg-black/5 focus:outline-none"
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

      <div className="flex items-center gap-2.5 text-ivory-300/70">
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
        {reel?.audioSrc && (
          <button
            aria-label={muted ? 'Unmute beat' : 'Mute beat'}
            onClick={toggleMute}
            className="btn-ghost !rounded-full !p-3"
          >
            {muted ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
          </button>
        )}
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
