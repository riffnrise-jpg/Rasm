import { ArrayBufferTarget, Muxer } from 'mp4-muxer';
import { drawFrame, loadTemplateFonts, preloadImage } from './drawFrame';
import { resolveReelSchedule } from './drawReel';
import type { Template, TemplateData } from '@/templates/types';

export interface ExportOptions {
  onProgress?: (progress: number) => void;
  signal?: AbortSignal;
}

export async function exportVideo(
  template: Template,
  data: TemplateData,
  themeId: string,
  options: ExportOptions = {}
) {
  const photoToLoad =
    typeof data.photo === 'string' && data.photo
      ? data.photo
      : template.hasPhoto
        ? '/placeholders/default-face.jpg'
        : '';
  const reelPhotos = template.reel
    ? Array.isArray(data.photos) && data.photos.length > 0
      ? data.photos
      : template.reel.defaultPhotos
    : [];

  await Promise.all([
    loadTemplateFonts(template),
    photoToLoad ? preloadImage(photoToLoad) : Promise.resolve(),
    ...reelPhotos.map((src) => preloadImage(src)),
  ]);
  const theme = template.themes.find((item) => item.id === themeId) ?? template.themes[0];

  const source = document.createElement('video');
  source.src = template.videoSrc;
  source.muted = true;
  source.playsInline = true;
  source.preload = 'auto';
  // Keep element in the DOM at native/template dimensions so browser hardware decoders process video frames at full fidelity
  source.width = template.width;
  source.height = template.height;
  source.style.position = 'fixed';
  source.style.left = '0';
  source.style.top = '0';
  source.style.width = `${template.width}px`;
  source.style.height = `${template.height}px`;
  source.style.opacity = '0.001';
  source.style.pointerEvents = 'none';
  source.style.zIndex = '-9999';
  document.body.appendChild(source);

  await new Promise<void>((resolve) => {
    let doneCalled = false;
    const done = () => {
      if (!doneCalled) {
        doneCalled = true;
        resolve();
      }
    };
    source.onloadedmetadata = done;
    source.onloadeddata = done;
    source.oncanplay = done;
    source.onerror = done;
    setTimeout(done, 3000);
    source.load();
  });

  if (source.videoWidth > 0 && source.readyState < HTMLMediaElement.HAVE_CURRENT_DATA) {
    await new Promise<void>((resolve) => {
      const done = () => resolve();
      source.oncanplay = done;
      setTimeout(done, 2000);
    });
  }

  try {
    const reelSchedule = template.reel ? resolveReelSchedule(template.reel, data) : null;
    const totalDuration = reelSchedule
      ? reelSchedule.totalDuration
      : source.duration || template.duration || 10;

    // Prefer standards-compliant non-fragmented MP4 (fastStart moov header + full keyframe table)
    // so Windows Media Player, Google Drive, Google Photos, and WhatsApp read exact duration & scrub cleanly.
    const videoConfig = await findSupportedVideoConfig(
      template.width,
      template.height,
      template.fps || 30,
      totalDuration
    );
    if (videoConfig) {
      return await exportStandardMp4(source, template, data, theme, totalDuration, videoConfig, options);
    }

    if (template.reel) {
      return await exportReelFallbackMediaRecorder(source, template, data, theme, totalDuration, options);
    }
    return await exportFallbackMediaRecorder(source, template, data, theme, totalDuration, options);
  } finally {
    source.pause();
    source.remove();
  }
}

async function findSupportedVideoConfig(
  width: number,
  height: number,
  fps: number,
  duration: number
): Promise<VideoEncoderConfig | null> {
  if (typeof VideoEncoder === 'undefined' || typeof VideoFrame === 'undefined') {
    return null;
  }

  const bitrate = duration > 15 ? 10_000_000 : 12_000_000;
  const candidates: VideoEncoderConfig[] = [
    {
      codec: 'avc1.4d002a', // H.264 Main Profile L4.2 (best cross-platform compatibility)
      width,
      height,
      bitrate,
      framerate: fps,
      avc: { format: 'avc' },
    },
    {
      codec: 'avc1.42002a', // Constrained Baseline L4.2
      width,
      height,
      bitrate,
      framerate: fps,
      avc: { format: 'avc' },
    },
    {
      codec: 'avc1.64002a', // High Profile L4.2
      width,
      height,
      bitrate,
      framerate: fps,
      avc: { format: 'avc' },
    },
    {
      codec: 'avc1.4d002a',
      width,
      height,
      bitrate: 10_000_000,
      framerate: fps,
      hardwareAcceleration: 'prefer-software',
      avc: { format: 'avc' },
    },
  ];

  for (const cfg of candidates) {
    try {
      const res = await VideoEncoder.isConfigSupported(cfg);
      if (res.supported) return res.config ?? cfg;
    } catch {
      // try next profile
    }
  }
  return null;
}

async function renderTrimmedReelAudio(
  audioSrc: string,
  totalDuration: number
): Promise<AudioBuffer | null> {
  const OfflineCtx =
    window.OfflineAudioContext ||
    (window as unknown as { webkitOfflineAudioContext?: typeof OfflineAudioContext })
      .webkitOfflineAudioContext;
  const AudioCtx =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;

  if (!OfflineCtx || !AudioCtx || !audioSrc) return null;

  try {
    const res = await fetch(audioSrc);
    const arrBuf = await res.arrayBuffer();
    const decodeCtx = new AudioCtx();
    let decoded: AudioBuffer;
    try {
      decoded = await decodeCtx.decodeAudioData(arrBuf);
    } finally {
      await decodeCtx.close().catch(() => undefined);
    }

    const sampleRate = 48000;
    const totalSamples = Math.max(1, Math.ceil(totalDuration * sampleRate));
    const offline = new OfflineCtx(2, totalSamples, sampleRate);
    const srcNode = offline.createBufferSource();
    srcNode.buffer = decoded;

    const gain = offline.createGain();
    const fadeStart = Math.max(0.5, totalDuration - 0.85);
    gain.gain.setValueAtTime(1, 0);
    gain.gain.setValueAtTime(1, fadeStart);
    gain.gain.linearRampToValueAtTime(0, totalDuration);

    srcNode.connect(gain);
    gain.connect(offline.destination);
    srcNode.start(0, 0, totalDuration);

    return await offline.startRendering();
  } catch {
    return null;
  }
}

async function exportStandardMp4(
  source: HTMLVideoElement,
  template: Template,
  data: TemplateData,
  theme: typeof template.themes[number],
  totalDuration: number,
  videoConfig: VideoEncoderConfig,
  options: ExportOptions
): Promise<Blob> {
  const fps = template.fps || 30;
  const reel = template.reel;
  const videoCutoff = reel ? reel.introDuration : totalDuration;

  const canvas = document.createElement('canvas');
  canvas.width = template.width;
  canvas.height = template.height;
  const ctx = canvas.getContext('2d', { alpha: false })!;
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';

  let renderedAudio: AudioBuffer | null = null;
  let audioConfig: AudioEncoderConfig | null = null;
  if (reel?.audioSrc && typeof AudioEncoder !== 'undefined' && typeof AudioData !== 'undefined') {
    try {
      const candidate: AudioEncoderConfig = {
        codec: 'mp4a.40.2',
        sampleRate: 48000,
        numberOfChannels: 2,
        bitrate: 128_000,
      };
      const support = await AudioEncoder.isConfigSupported(candidate);
      if (support.supported) {
        renderedAudio = await renderTrimmedReelAudio(reel.audioSrc, totalDuration);
        if (renderedAudio) {
          audioConfig = support.config ?? candidate;
        }
      }
    } catch {
      renderedAudio = null;
      audioConfig = null;
    }
  }

  const target = new ArrayBufferTarget();
  const muxer = new Muxer({
    target,
    video: {
      codec: 'avc',
      width: template.width,
      height: template.height,
      frameRate: fps,
    },
    ...(renderedAudio && audioConfig
      ? {
        audio: {
          codec: 'aac',
          numberOfChannels: 2,
          sampleRate: 48000,
        },
      }
      : {}),
    fastStart: 'in-memory',
  });

  let encodeError: Error | null = null;
  const videoEncoder = new VideoEncoder({
    output: (chunk, meta) => muxer.addVideoChunk(chunk, meta),
    error: (err) => {
      encodeError = err instanceof Error ? err : new Error(String(err));
    },
  });
  videoEncoder.configure(videoConfig);

  let audioEncoder: AudioEncoder | null = null;
  if (renderedAudio && audioConfig) {
    audioEncoder = new AudioEncoder({
      output: (chunk, meta) => muxer.addAudioChunk(chunk, meta),
      error: (err) => {
        encodeError = err instanceof Error ? err : new Error(String(err));
      },
    });
    audioEncoder.configure(audioConfig);
  }

  try {
    if (source.currentTime !== 0) {
      source.currentTime = 0;
      await new Promise<void>((resolve) => {
        const onSeeked = () => {
          source.removeEventListener('seeked', onSeeked);
          resolve();
        };
        source.addEventListener('seeked', onSeeked);
        setTimeout(resolve, 500);
      });
    }

    source.loop = false;
    await source.play().catch(() => undefined);

    const totalFrames = Math.max(1, Math.round(totalDuration * fps));
    const frameIntervalMs = 1000 / fps;
    const frameStepUs = Math.round(1_000_000 / fps);
    const startedAt = performance.now();
    let frameIdx = 0;

    await new Promise<void>((resolve, reject) => {
      let frameHandle = 0;
      let timerHandle = 0;
      const scheduleNext = (fast: boolean) => {
        if (fast) {
          timerHandle = window.setTimeout(step, 0);
        } else {
          frameHandle = requestAnimationFrame(step);
        }
      };

      const step = () => {
        if (options.signal?.aborted) {
          cancelAnimationFrame(frameHandle);
          clearTimeout(timerHandle);
          source.pause();
          reject(new DOMException('Export cancelled', 'AbortError'));
          return;
        }
        if (encodeError) {
          cancelAnimationFrame(frameHandle);
          clearTimeout(timerHandle);
          source.pause();
          reject(encodeError);
          return;
        }

        // Prevent GPU VideoEncoder backpressure stalls while keeping background video synced
        if (videoEncoder.encodeQueueSize > 4) {
          if (!source.paused) source.pause();
          scheduleNext(false);
          return;
        }

        const now = performance.now();
        const elapsed = now - startedAt;
        const targetMs = frameIdx * frameIntervalMs;
        const nextTime = Math.min(frameIdx / fps, totalDuration);
        const postIntroNoVideo = nextTime >= videoCutoff;

        if ((postIntroNoVideo || elapsed >= targetMs) && frameIdx < totalFrames) {
          const time = nextTime;

          if (time < videoCutoff) {
            if (source.paused && !source.ended) {
              void source.play().catch(() => undefined);
            }
            if (
              !source.seeking &&
              Number.isFinite(source.currentTime) &&
              source.currentTime - time > 0.25
            ) {
              source.pause();
            } else if (
              !source.seeking &&
              Number.isFinite(source.currentTime) &&
              time - source.currentTime > 0.35 &&
              time < videoCutoff - 0.1
            ) {
              source.currentTime = time;
            }
            ctx.imageSmoothingEnabled = true;
            ctx.imageSmoothingQuality = 'high';
            ctx.clearRect(0, 0, canvas.width, canvas.height);
            drawBackground(ctx, source);
          } else {
            if (!source.paused) source.pause();
            ctx.imageSmoothingEnabled = true;
            ctx.imageSmoothingQuality = 'high';
            ctx.clearRect(0, 0, canvas.width, canvas.height);
          }

          drawFrame(ctx, template, data, theme, time, { clear: false });

          const timestampUs = frameIdx * frameStepUs;
          const vFrame = new VideoFrame(canvas, {
            timestamp: timestampUs,
            duration: frameStepUs,
          });
          try {
            videoEncoder.encode(vFrame, { keyFrame: frameIdx % fps === 0 });
          } finally {
            vFrame.close();
          }

          frameIdx++;
          options.onProgress?.(Math.min(0.92, (frameIdx / totalFrames) * 0.92));
        }

        if (frameIdx >= totalFrames) {
          source.pause();
          resolve();
          return;
        }

        scheduleNext(frameIdx / fps >= videoCutoff);
      };
      frameHandle = requestAnimationFrame(step);
    });

    await videoEncoder.flush();
    if (encodeError) throw encodeError;
    options.onProgress?.(0.95);

    if (audioEncoder && renderedAudio) {
      const ch0 = renderedAudio.getChannelData(0);
      const ch1 = renderedAudio.numberOfChannels > 1 ? renderedAudio.getChannelData(1) : ch0;
      const totalSamples = renderedAudio.length;
      const sampleRate = renderedAudio.sampleRate;
      const chunkSize = 1024;

      for (let offset = 0; offset < totalSamples; offset += chunkSize) {
        const frames = Math.min(chunkSize, totalSamples - offset);
        const planar = new Float32Array(frames * 2);
        planar.set(ch0.subarray(offset, offset + frames), 0);
        planar.set(ch1.subarray(offset, offset + frames), frames);

        const audioData = new AudioData({
          format: 'f32-planar',
          sampleRate,
          numberOfChannels: 2,
          numberOfFrames: frames,
          timestamp: Math.round((offset / sampleRate) * 1_000_000),
          data: planar,
        });
        try {
          audioEncoder.encode(audioData);
        } finally {
          audioData.close();
        }
      }
      await audioEncoder.flush();
      if (encodeError) throw encodeError;
    }

    muxer.finalize();
    options.onProgress?.(1);
    return new Blob([target.buffer], { type: 'video/mp4' });
  } finally {
    try {
      if (videoEncoder.state !== 'closed') videoEncoder.close();
    } catch {
      // ignore
    }
    try {
      if (audioEncoder && audioEncoder.state !== 'closed') audioEncoder.close();
    } catch {
      // ignore
    }
  }
}

async function exportReelFallbackMediaRecorder(
  source: HTMLVideoElement,
  template: Template,
  data: TemplateData,
  theme: typeof template.themes[number],
  totalDuration: number,
  options: ExportOptions
) {
  const reel = template.reel!;
  const introDuration = reel.introDuration;

  const canvas = document.createElement('canvas');
  canvas.width = template.width;
  canvas.height = template.height;
  const ctx = canvas.getContext('2d', { alpha: false })!;
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';

  let audioCtx: AudioContext | null = null;
  let audioSource: AudioBufferSourceNode | null = null;
  let audioTracks: MediaStreamTrack[] = [];

  try {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (AudioCtx && reel.audioSrc) {
      const res = await fetch(reel.audioSrc);
      const arrBuf = await res.arrayBuffer();
      audioCtx = new AudioCtx();
      if (audioCtx.state === 'suspended') {
        await audioCtx.resume();
      }
      const decoded = await audioCtx.decodeAudioData(arrBuf);
      const dest = audioCtx.createMediaStreamDestination();
      const gain = audioCtx.createGain();
      const srcNode = audioCtx.createBufferSource();
      srcNode.buffer = decoded;
      srcNode.connect(gain);
      gain.connect(dest);
      audioSource = srcNode;
      audioTracks = dest.stream.getAudioTracks();
      const now = audioCtx.currentTime;
      const fadeStart = Math.max(0.5, totalDuration - 0.85);
      gain.gain.setValueAtTime(1, now);
      gain.gain.setValueAtTime(1, now + fadeStart);
      gain.gain.linearRampToValueAtTime(0, now + totalDuration);
    }
  } catch {
    audioTracks = [];
  }

  const canvasStream = canvas.captureStream(template.fps || 30);
  const stream = new MediaStream([...canvasStream.getVideoTracks(), ...audioTracks]);

  const candidates =
    audioTracks.length > 0
      ? [
        'video/mp4;codecs=avc1,mp4a.40.2',
        'video/webm;codecs=vp9,opus',
        'video/webm;codecs=vp8,opus',
        'video/webm',
      ]
      : [
        'video/mp4;codecs=avc1',
        'video/mp4',
        'video/webm;codecs=vp9',
        'video/webm;codecs=vp8',
        'video/webm',
      ];
  const mimeType =
    candidates.find(
      (candidate) => typeof MediaRecorder !== 'undefined' && MediaRecorder.isTypeSupported(candidate)
    ) ?? 'video/webm';

  let recorder: MediaRecorder;
  try {
    recorder = new MediaRecorder(stream, {
      mimeType,
      videoBitsPerSecond: 14_000_000,
    });
  } catch {
    recorder = new MediaRecorder(stream, { mimeType });
  }

  const chunks: BlobPart[] = [];
  recorder.ondataavailable = (event) => {
    if (event.data.size > 0) chunks.push(event.data);
  };
  const stopped = new Promise<void>((resolve) => {
    recorder.onstop = () => resolve();
  });

  if (source.currentTime !== 0) {
    source.currentTime = 0;
    await new Promise<void>((resolve) => {
      const onSeeked = () => {
        source.removeEventListener('seeked', onSeeked);
        resolve();
      };
      source.addEventListener('seeked', onSeeked);
      setTimeout(resolve, 500);
    });
  }

  ctx.clearRect(0, 0, canvas.width, canvas.height);
  drawBackground(ctx, source);
  drawFrame(ctx, template, data, theme, 0, { clear: false });

  source.loop = false;
  await source.play().catch(() => undefined);
  if (audioSource && audioCtx) {
    audioSource.start(audioCtx.currentTime, 0, totalDuration + 0.2);
  }
  recorder.start(250);

  const startedAt = performance.now();
  try {
    await new Promise<void>((resolve, reject) => {
      let frameHandle = 0;
      const render = () => {
        if (options.signal?.aborted) {
          cancelAnimationFrame(frameHandle);
          source.pause();
          try {
            audioSource?.stop();
          } catch {
            // ignore
          }
          recorder.stop();
          reject(new DOMException('Export cancelled', 'AbortError'));
          return;
        }

        const elapsed = (performance.now() - startedAt) / 1000;
        const time = Math.min(elapsed, totalDuration);

        ctx.imageSmoothingEnabled = true;
        ctx.imageSmoothingQuality = 'high';
        ctx.clearRect(0, 0, canvas.width, canvas.height);

        if (time < introDuration) {
          drawBackground(ctx, source);
        } else if (!source.paused) {
          source.pause();
        }
        drawFrame(ctx, template, data, theme, time, { clear: false });

        options.onProgress?.(Math.min(0.99, time / totalDuration));

        if (time >= totalDuration - 0.02) {
          source.pause();
          try {
            audioSource?.stop();
          } catch {
            // ignore
          }
          recorder.stop();
          resolve();
          return;
        }
        frameHandle = requestAnimationFrame(render);
      };
      frameHandle = requestAnimationFrame(render);
    });

    await stopped;
  } finally {
    if (audioCtx) {
      await audioCtx.close().catch(() => undefined);
    }
    stream.getTracks().forEach((track) => track.stop());
  }

  options.onProgress?.(1);
  return new Blob(chunks, { type: mimeType });
}

async function exportFallbackMediaRecorder(
  source: HTMLVideoElement,
  template: Template,
  data: TemplateData,
  theme: typeof template.themes[number],
  duration: number,
  options: ExportOptions
) {
  const canvas = document.createElement('canvas');
  canvas.width = template.width;
  canvas.height = template.height;
  const ctx = canvas.getContext('2d', { alpha: false })!;
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';

  const stream = canvas.captureStream(template.fps || 30);
  const mimeType =
    ['video/mp4;codecs=avc1', 'video/mp4', 'video/webm;codecs=vp9', 'video/webm;codecs=vp8', 'video/webm'].find(
      (candidate) => typeof MediaRecorder !== 'undefined' && MediaRecorder.isTypeSupported(candidate)
    ) ?? 'video/webm';

  let recorder: MediaRecorder;
  try {
    recorder = new MediaRecorder(stream, {
      mimeType,
      videoBitsPerSecond: 14_000_000,
    });
  } catch {
    recorder = new MediaRecorder(stream, { mimeType });
  }

  const chunks: BlobPart[] = [];
  recorder.ondataavailable = (event) => {
    if (event.data.size > 0) chunks.push(event.data);
  };
  const stopped = new Promise<void>((resolve) => {
    recorder.onstop = () => resolve();
  });

  if (source.currentTime !== 0) {
    source.currentTime = 0;
    await new Promise<void>((resolve) => {
      const onSeeked = () => {
        source.removeEventListener('seeked', onSeeked);
        resolve();
      };
      source.addEventListener('seeked', onSeeked);
      setTimeout(resolve, 500);
    });
  }

  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  drawBackground(ctx, source);
  drawFrame(ctx, template, data, theme, 0, { clear: false });

  source.loop = false;
  await source.play().catch(() => undefined);
  recorder.start(250);

  const startedAt = performance.now();
  await new Promise<void>((resolve, reject) => {
    let frameHandle = 0;
    const render = () => {
      if (options.signal?.aborted) {
        cancelAnimationFrame(frameHandle);
        source.pause();
        recorder.stop();
        reject(new DOMException('Export cancelled', 'AbortError'));
        return;
      }

      const elapsed = (performance.now() - startedAt) / 1000;
      const mediaTime =
        Number.isFinite(source.currentTime) && source.currentTime > 0 ? source.currentTime : elapsed;
      const time = Math.min(Math.max(mediaTime, elapsed * 0.96), duration);

      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = 'high';
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      drawBackground(ctx, source);
      drawFrame(ctx, template, data, theme, time, { clear: false });

      options.onProgress?.(Math.min(0.99, time / duration));

      if (source.ended || time >= duration - 0.02 || (performance.now() - startedAt) / 1000 >= duration + 1) {
        source.pause();
        recorder.stop();
        resolve();
        return;
      }
      frameHandle = requestAnimationFrame(render);
    };
    frameHandle = requestAnimationFrame(render);
  });

  await stopped;
  options.onProgress?.(1);
  stream.getTracks().forEach((track) => track.stop());
  return new Blob(chunks, { type: mimeType });
}

function drawBackground(ctx: CanvasRenderingContext2D, video: HTMLVideoElement) {
  const cw = ctx.canvas.width;
  const ch = ctx.canvas.height;

  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';

  if (video.videoWidth > 0 && (video.readyState >= HTMLMediaElement.HAVE_CURRENT_DATA || video.currentTime > 0)) {
    const vw = video.videoWidth;
    const vh = video.videoHeight;
    const canvasRatio = cw / ch;
    const videoRatio = vw / vh;
    let sx = 0;
    let sy = 0;
    let sw = vw;
    let sh = vh;
    if (videoRatio > canvasRatio) {
      sw = vh * canvasRatio;
      sx = (vw - sw) / 2;
    } else {
      sh = vw / canvasRatio;
      sy = (vh - sh) / 2;
    }
    ctx.drawImage(video, sx, sy, sw, sh, 0, 0, cw, ch);
    return;
  }

  const gradient = ctx.createLinearGradient(0, 0, cw, ch);
  gradient.addColorStop(0, '#8ed9df');
  gradient.addColorStop(0.5, '#5eb7bd');
  gradient.addColorStop(1, '#1f727e');
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, cw, ch);
}
