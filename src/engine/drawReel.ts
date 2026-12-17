import type { BeatReelConfig, Template, TemplateData, Theme } from '@/templates/types';
import { imageCache } from './drawFrame';
import {
  drawCoverCard,
  drawCoverPhoto,
  drawMaskTransition2D,
  drawModernOverlays,
  drawMosaic9Fill,
  drawNeonFrameCascade,
  drawNeonSplitScreen,
  drawPolaroidStack,
  drawQuadGridZoom,
  drawTriptychFilmstrip,
  easeOutExpo,
} from './effects/canvas2dFX';
import {
  REEL_STYLE_PRESETS,
  type ReelStylePresetId,
  type ReelTransitionId,
} from './effects/types';
import { getWebGLStage } from './effects/webglStage';

function getOrCacheImage(src: string): HTMLImageElement | null {
  if (!src) return null;
  let img = imageCache.get(src);
  if (!img) {
    img = new Image();
    img.src = src;
    imageCache.set(src, img);
  }
  return img.complete && img.naturalWidth > 0 ? img : null;
}

function isExtendedTransition(id: ReelTransitionId): boolean {
  return (
    id === 'card3DFlip' ||
    id === 'card3DCubeLeft' ||
    id === 'card3DCubeUp' ||
    id === 'card3DFanDeck' ||
    id === 'card3DSpinZoom' ||
    id === 'card3DCarouselArc' ||
    id === 'quadGridZoom' ||
    id === 'triptychFilmstrip' ||
    id === 'polaroidStack' ||
    id === 'mosaic9Fill' ||
    id === 'neonSplitScreen' ||
    id === 'neonFrameCascade'
  );
}

function drawOpeningBeatReveal(
  ctx: CanvasRenderingContext2D,
  currImg: HTMLImageElement,
  p: number,
  borderColor: string,
  currScale: number,
  tilt: number
) {
  const cw = ctx.canvas.width;
  const ch = ctx.canvas.height;
  const expoP = easeOutExpo(p);
  const scale = 1.32 - (1.32 - currScale) * expoP;
  const maxR = Math.hypot(cw, ch) * 0.6;
  const radius = Math.max(8, expoP * maxR);

  ctx.save();
  ctx.globalAlpha = Math.min(1, expoP * 1.35);
  ctx.beginPath();
  ctx.arc(cw / 2, ch / 2, radius, 0, Math.PI * 2);
  ctx.clip();
  drawCoverPhoto(ctx, currImg, scale, 0, 0, tilt * expoP);
  ctx.restore();

  if (p < 0.85) {
    ctx.save();
    ctx.strokeStyle = borderColor;
    ctx.globalAlpha = (1 - p / 0.85) * 0.85;
    ctx.lineWidth = 8 * (cw / 1080);
    ctx.beginPath();
    ctx.arc(cw / 2, ch / 2, radius, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }
}

function render2DFallback3D(
  ctx: CanvasRenderingContext2D,
  prevImg: HTMLImageElement,
  currImg: HTMLImageElement,
  p: number,
  borderColor: string,
  currScale: number
) {
  const cw = ctx.canvas.width;
  const ch = ctx.canvas.height;
  drawCoverPhoto(ctx, prevImg, 1.05);
  ctx.fillStyle = 'rgba(10, 6, 6, 0.72)';
  ctx.fillRect(0, 0, cw, ch);

  const cos = Math.cos(p * Math.PI);
  const showBack = cos < 0;
  const widthFactor = Math.max(0.06, Math.abs(cos));
  const scale = p < 0.5 ? 1 - 0.34 * Math.min(1, p * 3) : 0.66 + (currScale - 0.66) * Math.max(0, (p - 0.7) / 0.3);
  const w = cw * scale * widthFactor;
  const h = ch * scale;
  drawCoverCard(ctx, showBack ? currImg : prevImg, (cw - w) / 2, (ch - h) / 2, w, h, {
    radius: 26 * (cw / 1080),
    borderColor,
    borderWidth: 3 * (cw / 1080),
  });
}

export interface ResolvedReelSchedule {
  photoSources: string[];
  beats: number[];
  totalDuration: number;
}

/**
 * Computes beat timestamps and total reel duration dynamically from the number
 * of photos so each photo plays once cleanly without repeating to pad a fixed length.
 */
export function resolveReelSchedule(
  reel: BeatReelConfig,
  data: TemplateData
): ResolvedReelSchedule {
  const userPhotos = Array.isArray(data.photos) && data.photos.length > 0 ? data.photos : [];
  const photoSources = userPhotos.length > 0 ? userPhotos : reel.defaultPhotos;
  const count = Math.max(1, photoSources.length);

  const baseBeats = reel.beats;
  const beatStep = (reel.halfBeatInterval ?? 0.4445) * 2;
  const beats: number[] = [];

  for (let i = 0; i < count; i++) {
    if (i < baseBeats.length) {
      beats.push(baseBeats[i]);
    } else {
      const prev = beats[i - 1] ?? reel.introDuration;
      beats.push(Number((prev + beatStep).toFixed(2)));
    }
  }

  const lastBeat = beats[beats.length - 1] ?? reel.introDuration;
  const totalDuration = Number((lastBeat + 1.35).toFixed(2));

  return { photoSources, beats, totalDuration };
}

export function drawReelFrame(
  ctx: CanvasRenderingContext2D,
  template: Template,
  data: TemplateData,
  theme: Theme,
  time: number
) {
  const reel = template.reel;
  if (!reel || time < reel.introDuration) return;

  const cw = ctx.canvas.width;
  const ch = ctx.canvas.height;

  const schedule = resolveReelSchedule(reel, data);
  const loadedPhotos = schedule.photoSources
    .map((src) => getOrCacheImage(src))
    .filter((img): img is HTMLImageElement => img !== null);

  if (loadedPhotos.length === 0) return;

  const beats = schedule.beats;
  let beatIdx = 0;
  for (let i = 0; i < beats.length; i++) {
    if (time >= beats[i]) beatIdx = i;
    else break;
  }

  const beatStart = beats[beatIdx];
  const nextBeat = beats[beatIdx + 1] ?? schedule.totalDuration;
  const beatDur = Math.max(0.4, nextBeat - beatStart);
  const localT = Math.max(0, time - beatStart);

  const fallbackStyle = reel.defaultStyle ?? 'capcut-mix';
  const styleId =
    typeof data.style === 'string' && data.style in REEL_STYLE_PRESETS
      ? (data.style as ReelStylePresetId)
      : fallbackStyle;
  const preset = REEL_STYLE_PRESETS[styleId];
  const sequence = reel.transitions && reel.transitions.length > 0 ? reel.transitions : preset.transitions;
  const transition = sequence[beatIdx % sequence.length];

  const transDur = isExtendedTransition(transition)
    ? Math.min(beatDur * 0.74, 0.64)
    : Math.min(beatDur * 0.48, 0.42);
  const transP = Math.min(1, localT / transDur);

  // Rhythmic sub-beat pulse & subtle handheld motion sway
  const halfStep = reel.halfBeatInterval ?? 0.4445;
  const subElapsed = localT % halfStep;
  const subPulse = Math.exp(-subElapsed * 9.5) * 0.028;

  const dir = beatIdx % 2 === 0 ? 1 : -1;
  const driftProgress = Math.min(1, localT / beatDur);
  const kenBurns = dir > 0 ? 1.02 + driftProgress * 0.08 : 1.1 - driftProgress * 0.08;
  const beatPunch = Math.exp(-localT * 11) * 0.12;
  const currScale = kenBurns + beatPunch + subPulse;
  const tilt = Math.sin(driftProgress * Math.PI) * 0.012 * dir;

  const currImg = loadedPhotos[beatIdx % loadedPhotos.length];
  const prevImg = loadedPhotos[(beatIdx - 1 + loadedPhotos.length) % loadedPhotos.length];

  ctx.fillStyle = '#0a0606';
  ctx.fillRect(0, 0, cw, ch);

  if (transP < 1) {
    if (beatIdx === 0) {
      // Opening beat transitions directly from dark intro into Photo #1 — never flashes the last photo
      drawOpeningBeatReveal(ctx, currImg, transP, theme.colors.secondary, currScale, tilt);
    } else {
      const stage = getWebGLStage(cw);

      if (transition === 'card3DFlip' || transition === 'card3DSpinZoom') {
        const mode = transition === 'card3DSpinZoom' ? 'spin360' : 'yFlip';
        if (stage) {
          const glOut = stage.render3DCardFlip({
            mode,
            prevImg,
            currImg,
            cw,
            ch,
            p: transP,
            borderColor: theme.colors.secondary,
            currScale,
          });
          ctx.drawImage(glOut, 0, 0, cw, ch);
        } else {
          render2DFallback3D(ctx, prevImg, currImg, transP, theme.colors.secondary, currScale);
        }
      } else if (transition === 'card3DCubeLeft' || transition === 'card3DCubeUp') {
        if (stage) {
          const glOut = stage.render3DCube({
            axis: transition === 'card3DCubeUp' ? 'vertical' : 'horizontal',
            prevImg,
            currImg,
            cw,
            ch,
            p: transP,
            borderColor: theme.colors.secondary,
          });
          ctx.drawImage(glOut, 0, 0, cw, ch);
        } else {
          render2DFallback3D(ctx, prevImg, currImg, transP, theme.colors.secondary, currScale);
        }
      } else if (transition === 'card3DFanDeck') {
        if (stage) {
          const glOut = stage.render3DFanDeck({
            photos: loadedPhotos,
            currIdx: beatIdx,
            cw,
            ch,
            p: transP,
            borderColor: theme.colors.secondary,
            currScale,
          });
          ctx.drawImage(glOut, 0, 0, cw, ch);
        } else {
          drawPolaroidStack(ctx, loadedPhotos, beatIdx, transP, theme.colors.secondary, currScale);
        }
      } else if (transition === 'card3DCarouselArc') {
        if (stage) {
          const glOut = stage.render3DCarouselArc({
            photos: loadedPhotos,
            currIdx: beatIdx,
            cw,
            ch,
            p: transP,
            borderColor: theme.colors.secondary,
            currScale,
          });
          ctx.drawImage(glOut, 0, 0, cw, ch);
        } else {
          drawTriptychFilmstrip(ctx, loadedPhotos, beatIdx, transP, theme.colors.secondary, currScale);
        }
      } else if (
        transition === 'whipPanBlur' ||
        transition === 'warpZoomSpin' ||
        transition === 'glitchRgbSlice' ||
        transition === 'kaleidoPrism' ||
        transition === 'liquidRipple' ||
        transition === 'rgbSplitZoom' ||
        transition === 'cyberMirrorTile'
      ) {
        const modeMap = {
          whipPanBlur: 0,
          warpZoomSpin: 1,
          glitchRgbSlice: 2,
          kaleidoPrism: 3,
          liquidRipple: 4,
          rgbSplitZoom: 6,
          cyberMirrorTile: 7,
        } as const;
        if (stage) {
          const glOut = stage.renderShaderTransition(
            modeMap[transition],
            prevImg,
            currImg,
            cw,
            ch,
            transP,
            localT,
            currScale
          );
          ctx.drawImage(glOut, 0, 0, cw, ch);
        } else {
          drawMaskTransition2D(
            ctx,
            'diamondMask',
            prevImg,
            currImg,
            transP,
            theme.colors.secondary,
            currScale,
            tilt
          );
        }
      } else if (transition === 'quadGridZoom') {
        drawQuadGridZoom(ctx, loadedPhotos, beatIdx, transP, theme.colors.secondary, currScale);
      } else if (transition === 'triptychFilmstrip') {
        drawTriptychFilmstrip(ctx, loadedPhotos, beatIdx, transP, theme.colors.secondary, currScale);
      } else if (transition === 'polaroidStack') {
        drawPolaroidStack(ctx, loadedPhotos, beatIdx, transP, theme.colors.secondary, currScale);
      } else if (transition === 'mosaic9Fill') {
        drawMosaic9Fill(ctx, loadedPhotos, beatIdx, transP, theme.colors.secondary, currScale);
      } else if (transition === 'neonSplitScreen') {
        drawNeonSplitScreen(
          ctx,
          loadedPhotos,
          beatIdx,
          transP,
          theme.colors.secondary,
          theme.colors.accent,
          currScale
        );
      } else if (transition === 'neonFrameCascade') {
        drawNeonFrameCascade(
          ctx,
          loadedPhotos,
          beatIdx,
          transP,
          theme.colors.secondary,
          theme.colors.accent,
          currScale
        );
      } else {
        drawMaskTransition2D(
          ctx,
          transition,
          prevImg,
          currImg,
          transP,
          theme.colors.secondary,
          currScale,
          tilt
        );
      }
    }
  } else {
    drawCoverPhoto(ctx, currImg, currScale, 0, 0, tilt);
  }

  // Modern layered lighting, anamorphic sweeps & theme-matched particles
  drawModernOverlays(
    ctx,
    reel.overlays ?? preset.overlays,
    time,
    localT,
    theme.colors.accent,
    theme.colors.secondary
  );

  // Subtle dark editorial vignette & delicate golden frame
  const vig = ctx.createRadialGradient(cw / 2, ch / 2, cw * 0.36, cw / 2, ch / 2, ch * 0.66);
  vig.addColorStop(0, 'rgba(10, 6, 6, 0)');
  vig.addColorStop(1, 'rgba(10, 6, 6, 0.38)');
  ctx.fillStyle = vig;
  ctx.fillRect(0, 0, cw, ch);

  const inset = 24 * (cw / 1080);
  ctx.save();
  ctx.strokeStyle = theme.colors.secondary;
  ctx.globalAlpha = 0.42;
  ctx.lineWidth = 2 * (cw / 1080);
  ctx.beginPath();
  ctx.strokeRect(inset, inset, cw - inset * 2, ch - inset * 2);
  ctx.restore();

  // Smooth fade out at end of reel synchronized with audio fade
  const fadeStart = schedule.totalDuration - 0.8;
  if (time >= fadeStart) {
    const fadeAlpha = Math.min(1, (time - fadeStart) / 0.8);
    ctx.fillStyle = `rgba(10, 6, 6, ${fadeAlpha})`;
    ctx.fillRect(0, 0, cw, ch);
  }
}
