import type { Layer, Template, TemplateData, Theme, Animation } from '@/templates/types';
import { drawReelFrame } from './drawReel';

export const imageCache = new Map<string, HTMLImageElement>();
const fitTextCache = new Map<string, number>();
let cachedSandPattern: CanvasPattern | null = null;
let cachedSilkPattern: CanvasPattern | null = null;

function getSandPattern(ctx: CanvasRenderingContext2D): CanvasPattern | null {
  if (cachedSandPattern) return cachedSandPattern;
  if (typeof document === 'undefined') return null;
  const tile = document.createElement('canvas');
  tile.width = 96;
  tile.height = 96;
  const tctx = tile.getContext('2d');
  if (!tctx) return null;

  for (let i = 0; i < 420; i++) {
    const sx = Math.abs(Math.sin(i * 12.9898) * 43758.5453) % 1;
    const sy = Math.abs(Math.sin(i * 78.233) * 19341.123) % 1;
    const bright = i % 2 === 0;
    tctx.fillStyle = bright ? 'rgba(255, 224, 150, 0.34)' : 'rgba(55, 28, 6, 0.36)';
    tctx.fillRect(Math.floor(sx * 96), Math.floor(sy * 96), bright ? 2 : 1, 1);
  }
  cachedSandPattern = ctx.createPattern(tile, 'repeat');
  return cachedSandPattern;
}

function getSilkPattern(ctx: CanvasRenderingContext2D): CanvasPattern | null {
  if (cachedSilkPattern) return cachedSilkPattern;
  if (typeof document === 'undefined') return null;
  const tile = document.createElement('canvas');
  tile.width = 16;
  tile.height = 16;
  const tctx = tile.getContext('2d');
  if (!tctx) return null;

  // Fine diagonal Banarasi zari weave sheen
  tctx.strokeStyle = 'rgba(255, 248, 210, 0.28)';
  tctx.lineWidth = 1;
  for (let i = -16; i <= 32; i += 4) {
    tctx.beginPath();
    tctx.moveTo(i, 0);
    tctx.lineTo(i - 16, 16);
    tctx.stroke();
  }
  tctx.strokeStyle = 'rgba(110, 68, 8, 0.16)';
  for (let i = -16; i <= 32; i += 8) {
    tctx.beginPath();
    tctx.moveTo(i + 2, 0);
    tctx.lineTo(i - 14, 16);
    tctx.stroke();
  }
  cachedSilkPattern = ctx.createPattern(tile, 'repeat');
  return cachedSilkPattern;
}

function ease(value: number, kind: Animation['easing']): number {
  const t = Math.max(0, Math.min(1, value));
  if (kind === 'linear') return t;
  if (kind === 'easeInOutCubic') {
    return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
  }
  // easeOutCubic
  return 1 - Math.pow(1 - t, 3);
}

function formatDate(value: string) {
  if (!value) return '';
  const date = new Date(value.includes('T') ? value : `${value}T12:00:00`);
  if (Number.isNaN(date.getTime())) return value;
  const day = date.getDate();
  const suffix =
    day % 100 >= 11 && day % 100 <= 13
      ? 'TH'
      : ({ 1: 'ST', 2: 'ND', 3: 'RD' } as Record<number, string>)[day % 10] || 'TH';
  const month = date.toLocaleString('en-US', { month: 'long' }).toUpperCase();
  const year = date.getFullYear();
  return `${day}${suffix} ${month}, ${year}`;
}

function formatTime(value: string) {
  if (!value) return '';
  const date = new Date(value.includes('T') ? value : `2026-01-01T${value}`);
  if (Number.isNaN(date.getTime())) return '';
  return date.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit', hour12: true });
}

function resolveContent(content: string, data: TemplateData) {
  return content.replace(/\{(.*?)\}/g, (_, key: string) => {
    const k = key.trim();
    const val = data[k];
    if (val !== undefined && val !== '') return String(val);
    if (k === 'name') return String(data.personName || data.groomName || data.brideName || 'Aarav');
    if (k === 'photo') return String(data.photo || '/placeholders/default-face.jpg');
    if (k === 'bride' || k === 'brideName') return String(data.brideName || data.bride || 'Ananya');
    if (k === 'groom' || k === 'groomName') return String(data.groomName || data.groom || 'Rahul');
    if (k === 'venue') return String(data.venue || data.extra || 'Country Inn, Udaipur');
    if (k === 'address') return String(data.address || '');
    if (k === 'date') return formatDate(String(data.date || data.eventDateTime || ''));
    if (k === 'time') return formatTime(String(data.eventDateTime || ''));
    if (k === 'dateTime') {
      const d = formatDate(String(data.date || data.eventDateTime || ''));
      const t = formatTime(String(data.eventDateTime || ''));
      return t ? `${d} • ${t}` : d;
    }
    return '';
  });
}

function color(value: string, theme: Theme) {
  if (value === 'primary') return theme.colors.primary;
  if (value === 'secondary') return theme.colors.secondary;
  if (value === 'accent') return theme.colors.accent;
  return value;
}

function getLayerFont(layer: Extract<Layer, { type: 'text' }>, data: TemplateData) {
  if (layer.id === 'names' || layer.id === 'name') {
    if (data.fontStyle === 'tangerine') return 'Tangerine';
    if (data.fontStyle === 'fleur-de-leah') return 'Fleur De Leah';
    if (data.fontStyle === 'lavishly-yours') return 'Lavishly Yours';
    if (data.fontStyle === 'alex-brush') return 'Alex Brush';
    if (data.fontStyle === 'pinyon-script') return 'Pinyon Script';
    if (data.fontStyle === 'great-vibes') return 'Great Vibes';
    return layer.fontFamily || 'Great Vibes';
  }
  return layer.fontFamily;
}

function measureSpacedText(ctx: CanvasRenderingContext2D, text: string, spacing: number): number {
  if (!text) return 0;
  if (!spacing) return ctx.measureText(text).width;
  let total = 0;
  const chars = Array.from(text);
  for (let i = 0; i < chars.length; i++) {
    total += ctx.measureText(chars[i]).width + (i < chars.length - 1 ? spacing : 0);
  }
  return total;
}

function drawSpacedText(
  ctx: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  spacing: number,
  mode: 'fill' | 'stroke' = 'fill'
) {
  if (!text) return;
  if (!spacing) {
    if (mode === 'fill') ctx.fillText(text, x, y);
    else ctx.strokeText(text, x, y);
    return;
  }
  const chars = Array.from(text);
  const totalWidth = measureSpacedText(ctx, text, spacing);
  let curX =
    ctx.textAlign === 'center'
      ? x - totalWidth / 2
      : ctx.textAlign === 'right'
        ? x - totalWidth
        : x;
  const oldAlign = ctx.textAlign;
  ctx.textAlign = 'left';
  for (let i = 0; i < chars.length; i++) {
    const char = chars[i];
    if (mode === 'fill') ctx.fillText(char, curX, y);
    else ctx.strokeText(char, curX, y);
    curX += ctx.measureText(char).width + spacing;
  }
  ctx.textAlign = oldAlign;
}

function state(animation: Animation | undefined, time: number) {
  if (!animation || animation.kind === 'none') {
    return { opacity: 1, y: 0, scale: 1, scaleX: 1, rotation: 0, blur: 0, tracking: 0 };
  }
  if (time < animation.start) {
    return {
      opacity: 0,
      y: animation.rise ?? 18,
      scale: animation.kind === 'scaleIn' ? 0.88 : animation.kind === 'cinematicReveal' ? 1.06 : 1,
      scaleX: animation.kind === 'drawOn' ? 0 : 1,
      rotation: 0,
      blur: 0,
      tracking: animation.tracking ?? 0,
    };
  }

  const p = Math.max(0, Math.min(1, (time - animation.start) / animation.duration));
  const phase = ease(p, animation.easing);

  // Cinematic Veo Reveal: subtle focus breathing and tracking contraction
  if (animation.kind === 'cinematicReveal') {
    const ambientTime = Math.max(0, time - animation.start - animation.duration);
    const ambientScale = p >= 1 ? Math.sin(ambientTime * 1.2) * 0.008 : 0;
    const ambientY = p >= 1 ? Math.sin(ambientTime * 1.5) * 1.2 : 0;

    return {
      opacity: phase,
      y: (animation.rise ?? 16) * (1 - phase) + ambientY,
      scale: 1.06 - phase * 0.06 + ambientScale,
      scaleX: 1,
      rotation: 0,
      blur: 0,
      tracking: (1 - phase) * (animation.tracking ?? 4),
    };
  }

  // Fade up
  if (animation.kind === 'fadeUp') {
    return {
      opacity: phase,
      y: (animation.rise ?? 18) * (1 - phase),
      scale: 1,
      scaleX: 1,
      rotation: 0,
      blur: 0,
      tracking: 0,
    };
  }

  // Scale in
  if (animation.kind === 'scaleIn') {
    return {
      opacity: phase,
      y: 0,
      scale: 0.88 + phase * 0.12,
      scaleX: 1,
      rotation: 0,
      blur: 0,
      tracking: 0,
    };
  }

  // DrawOn for ornaments
  if (animation.kind === 'drawOn') {
    return {
      opacity: Math.min(1, phase * 1.4),
      y: 0,
      scale: 1,
      scaleX: phase,
      rotation: 0,
      blur: 0,
      tracking: 0,
    };
  }

  // Sway
  if (animation.kind === 'sway') {
    return {
      opacity: 1,
      y: 0,
      scale: 1,
      scaleX: 1,
      rotation: Math.sin(time * 1.6) * 0.03,
      blur: 0,
      tracking: 0,
    };
  }

  // Pulse
  if (animation.kind === 'pulse') {
    return {
      opacity: 0.85 + Math.sin(time * 2.8) * 0.15,
      y: 0,
      scale: 1,
      scaleX: 1,
      rotation: 0,
      blur: 0,
      tracking: 0,
    };
  }

  return { opacity: phase, y: 0, scale: 1, scaleX: 1, rotation: 0, blur: 0, tracking: 0 };
}

function fitText(
  ctx: CanvasRenderingContext2D,
  text: string,
  fontTemplate: string,
  maxWidth: number,
  baseSize: number,
  spacing = 0
) {
  const cacheKey = `${text}|${fontTemplate}|${maxWidth}|${spacing}`;
  const cached = fitTextCache.get(cacheKey);
  if (cached !== undefined) return cached;

  let size = baseSize;
  while (size > baseSize * 0.55) {
    ctx.font = fontTemplate.replace(`${baseSize}px`, `${size}px`);
    const width = Math.max(
      ...text.split('\n').map((line) => measureSpacedText(ctx, line, spacing))
    );
    if (width <= maxWidth) break;
    size -= 1;
  }
  fitTextCache.set(cacheKey, size);
  return size;
}

function drawSparklerEmbers(
  ctx: CanvasRenderingContext2D,
  totalWidth: number,
  size: number,
  time: number,
  startTime: number
) {
  const elapsed = Math.max(0, time - startTime);
  const count = 16;

  ctx.save();
  ctx.shadowColor = 'transparent';
  ctx.shadowBlur = 0;
  ctx.shadowOffsetY = 0;
  ctx.globalCompositeOperation = 'lighter';

  for (let i = 0; i < count; i++) {
    // Deterministic spread along the text width and height
    const seedA = Math.sin(i * 12.9898) * 43758.5453;
    const randX = seedA - Math.floor(seedA);
    const seedB = Math.sin(i * 78.233) * 19341.123;
    const randY = seedB - Math.floor(seedB);

    const cycle = (elapsed * (1.35 + (i % 4) * 0.25) + randX * 3.1) % 1.0;
    const alpha = Math.sin(cycle * Math.PI);
    if (alpha <= 0.05) continue;

    const px = (randX - 0.5) * (totalWidth * 1.08);
    const py = (randY - 0.5) * (size * 0.95) - cycle * 14;
    const r = (2.8 + (i % 3) * 1.8) * (0.65 + alpha * 0.55);

    ctx.globalAlpha = alpha * 0.92;
    ctx.fillStyle = i % 3 === 0 ? '#FFFDF0' : '#FFD55A';

    // Crisp 4-point star sparkle
    ctx.beginPath();
    ctx.moveTo(px, py - r * 2.1);
    ctx.lineTo(px + r * 0.42, py - r * 0.42);
    ctx.lineTo(px + r * 2.1, py);
    ctx.lineTo(px + r * 0.42, py + r * 0.42);
    ctx.lineTo(px, py + r * 2.1);
    ctx.lineTo(px - r * 0.42, py + r * 0.42);
    ctx.lineTo(px - r * 2.1, py);
    ctx.lineTo(px - r * 0.42, py - r * 0.42);
    ctx.closePath();
    ctx.fill();

    // Micro firework ember dot
    ctx.beginPath();
    ctx.arc(px + (randY - 0.5) * 26, py + 12, r * 0.42, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.restore();
}

function drawSandMotes(
  ctx: CanvasRenderingContext2D,
  totalWidth: number,
  size: number,
  time: number,
  startTime: number
) {
  const elapsed = Math.max(0, time - startTime);
  const count = 18;

  ctx.save();
  ctx.shadowColor = 'transparent';
  ctx.shadowBlur = 0;
  ctx.shadowOffsetY = 0;

  for (let i = 0; i < count; i++) {
    const seedA = Math.sin(i * 19.313) * 29431.71;
    const rx = seedA - Math.floor(seedA);
    const seedB = Math.sin(i * 61.17) * 14713.39;
    const ry = seedB - Math.floor(seedB);

    const drift = (elapsed * 0.45 + rx * 2.0) % 1.0;
    const alpha = Math.sin(drift * Math.PI) * 0.72;
    if (alpha <= 0.04) continue;

    const px = (rx - 0.5) * (totalWidth * 1.15) + drift * 22;
    const py = (ry - 0.5) * (size * 0.9) - drift * 10;
    const r = 1.4 + (i % 3) * 0.8;

    ctx.globalAlpha = alpha;
    ctx.fillStyle = i % 2 === 0 ? '#C9923B' : '#FFE099';
    ctx.beginPath();
    ctx.arc(px, py, r, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.restore();
}

function drawCalligraphyWave(
  ctx: CanvasRenderingContext2D,
  text: string,
  layer: Extract<Layer, { type: 'text' }>,
  size: number,
  theme: Theme,
  time: number
) {
  const anim = layer.animation!;
  const spread = anim.spread ?? 0.55;
  const rise = anim.rise ?? 20;
  const totalDuration = anim.duration;

  const totalWidth = ctx.measureText(text).width;
  let curX = -totalWidth / 2;

  // Ambient slow floating after reveal
  const allArrived = time >= anim.start + totalDuration;
  const ambientScale = allArrived ? 1.0 + Math.sin((time - anim.start) * 1.4) * 0.007 : 1.0;
  const ambientY = allArrived ? Math.sin((time - anim.start) * 1.8) * 1.5 : 0;

  ctx.save();
  ctx.scale(ambientScale, ambientScale);
  ctx.translate(0, ambientY);

  // Pre-create multi-stop Royal Gradient (deep velvety burgundy)
  const grad = ctx.createLinearGradient(0, -size * 0.55, 0, size * 0.55);
  grad.addColorStop(0.0, theme.colors.primary);
  grad.addColorStop(0.3, theme.colors.accent);
  grad.addColorStop(0.7, theme.colors.secondary);
  grad.addColorStop(1.0, theme.colors.primary);

  const strokeWidth = layer.weight >= 600 ? Math.max(1.8, size * 0.028) : 0;
  const chars = Array.from(text);
  const charWidths = chars.map((c) => ctx.measureText(c).width);

  chars.forEach((char, idx) => {
    const charWidth = charWidths[idx];
    const charProgressFraction = chars.length > 1 ? idx / (chars.length - 1) : 0;
    const charStartTime = anim.start + charProgressFraction * spread;

    if (time < charStartTime) {
      curX += charWidth;
      return;
    }

    const charElapsed = time - charStartTime;
    const charDuration = 0.5;
    const charP = Math.max(0, Math.min(1, charElapsed / charDuration));
    const easeP = 1 - Math.pow(1 - charP, 3);

    const charY = (1 - easeP) * rise;
    const charScale = 0.92 + easeP * 0.08;
    const charTilt = (1 - easeP) * -0.04;

    ctx.save();
    ctx.globalAlpha *= easeP;
    ctx.translate(curX + charWidth / 2, charY);
    ctx.scale(charScale, charScale);
    ctx.rotate(charTilt);

    // Warm drop shadow, fiery sparkler glow, or sculpted 3D sandstone shadow
    if (layer.sparkle && layer.glow) {
      ctx.shadowColor = layer.glow.color;
      ctx.shadowBlur = Math.min(16, layer.glow.blur);
      ctx.shadowOffsetY = 0;
    } else {
      ctx.shadowColor = layer.shadow?.color ?? 'rgba(40, 8, 14, 0.42)';
      ctx.shadowBlur = layer.shadow?.blur ?? 6;
      ctx.shadowOffsetX = layer.shadow?.offsetX ?? 0;
      ctx.shadowOffsetY = layer.shadow?.offsetY ?? 2;
    }
    ctx.textAlign = 'center';

    if (layer.outline) {
      const outlineWidth =
        layer.outline.width !== undefined
          ? layer.outline.width * (ctx.canvas.width / 1080)
          : Math.max(2.5, size * 0.042);
      ctx.strokeStyle = layer.outline.color;
      ctx.lineWidth = outlineWidth;
      ctx.lineJoin = 'round';
      ctx.strokeText(char, 0, 0);
      ctx.shadowColor = 'transparent';
      ctx.shadowBlur = 0;
      ctx.shadowOffsetX = 0;
      ctx.shadowOffsetY = 0;
    }

    ctx.fillStyle = grad;
    if (strokeWidth > 0 && !layer.outline) {
      ctx.strokeStyle = grad;
      ctx.lineWidth = strokeWidth;
      ctx.lineJoin = 'round';
      ctx.strokeText(char, 0, 0);
    }
    ctx.fillText(char, 0, 0);

    // Woven Banarasi zari silk sheen overlay when silk mode is enabled
    if (layer.silk) {
      const silk = getSilkPattern(ctx);
      if (silk) {
        ctx.shadowColor = 'transparent';
        ctx.shadowBlur = 0;
        ctx.shadowOffsetX = 0;
        ctx.shadowOffsetY = 0;
        ctx.fillStyle = silk;
        ctx.fillText(char, 0, 0);
      }
    }

    // Sculpted sandstone grain overlay when sandy mode is enabled
    if (layer.sandy) {
      const sand = getSandPattern(ctx);
      if (sand) {
        ctx.shadowColor = 'transparent';
        ctx.shadowBlur = 0;
        ctx.shadowOffsetX = 0;
        ctx.shadowOffsetY = 0;
        ctx.fillStyle = sand;
        if (strokeWidth > 0) {
          ctx.strokeStyle = sand;
          ctx.strokeText(char, 0, 0);
        }
        ctx.fillText(char, 0, 0);
      }
    }

    ctx.restore();
    curX += charWidth;
  });

  // Veo Specular Light Sweep (clips cleanly onto burgundy letters with source-atop)
  if (time >= anim.start + spread) {
    const sweepPeriod = 3.4;
    const elapsed = time - anim.start - spread;
    const sweepPhase = (elapsed % sweepPeriod) / sweepPeriod;
    const sweepCenter = -totalWidth * 0.6 + totalWidth * 1.8 * sweepPhase;
    const sweepWidth = Math.max(90, totalWidth * 0.35);

    const shimmerGrad = ctx.createLinearGradient(
      sweepCenter - sweepWidth,
      0,
      sweepCenter + sweepWidth,
      0
    );
    shimmerGrad.addColorStop(0.0, 'rgba(255, 235, 170, 0)');
    shimmerGrad.addColorStop(0.5, 'rgba(255, 245, 215, 0.65)');
    shimmerGrad.addColorStop(1.0, 'rgba(255, 235, 170, 0)');

    ctx.save();
    ctx.shadowColor = 'transparent';
    ctx.shadowBlur = 0;
    ctx.shadowOffsetY = 0;
    ctx.globalCompositeOperation = 'source-atop';
    ctx.fillStyle = shimmerGrad;
    ctx.textAlign = 'center';
    if (strokeWidth > 0) {
      ctx.strokeStyle = shimmerGrad;
      ctx.lineWidth = strokeWidth;
      ctx.lineJoin = 'round';
      ctx.strokeText(text, 0, 0);
    }
    ctx.fillText(text, 0, 0);
    ctx.restore();
  }

  // Animated sparkler embers & twinkling firecracker stars around calligraphy
  if (layer.sparkle && time >= anim.start + 0.15) {
    drawSparklerEmbers(ctx, totalWidth, size, time, anim.start);
  }

  // Drifting desert golden sand motes around calligraphy
  if (layer.sandy && time >= anim.start + 0.15) {
    drawSandMotes(ctx, totalWidth, size, time, anim.start);
  }

  ctx.restore();
}

function drawLetterStagger(
  ctx: CanvasRenderingContext2D,
  text: string,
  layer: Extract<Layer, { type: 'text' }>,
  size: number,
  theme: Theme,
  time: number
) {
  const anim = layer.animation!;
  const spread = anim.spread ?? 0.85;
  const rise = anim.rise ?? 24;
  const totalDuration = anim.duration;

  const totalWidth = ctx.measureText(text).width;
  let curX = -totalWidth / 2;

  const allArrived = time >= anim.start + totalDuration;
  const ambientScale = allArrived ? 1.0 + Math.sin((time - anim.start) * 1.5) * 0.008 : 1.0;
  const ambientY = allArrived ? Math.sin((time - anim.start) * 2.0) * 1.2 : 0;

  ctx.save();
  ctx.scale(ambientScale, ambientScale);
  ctx.translate(0, ambientY);

  const grad = ctx.createLinearGradient(0, -size * 0.55, 0, size * 0.55);
  grad.addColorStop(0.0, theme.colors.primary);
  grad.addColorStop(0.35, theme.colors.accent);
  grad.addColorStop(0.7, theme.colors.secondary);
  grad.addColorStop(1.0, theme.colors.primary);

  const strokeWidth = layer.weight >= 600 ? Math.max(1.8, size * 0.028) : 0;
  const chars = Array.from(text);
  const charWidths = chars.map((c) => ctx.measureText(c).width);

  chars.forEach((char, idx) => {
    const charWidth = charWidths[idx];
    const fraction = chars.length > 1 ? idx / (chars.length - 1) : 0;
    const charStartTime = anim.start + fraction * spread;

    if (time < charStartTime) {
      curX += charWidth;
      return;
    }

    const elapsed = time - charStartTime;
    const charDuration = 0.45;
    const p = Math.max(0, Math.min(1, elapsed / charDuration));
    // Spring overshoot ease
    const easeP = p < 0.6 ? 2.5 * p : 1 + Math.sin((p - 0.6) * Math.PI * 2.5) * 0.08 * (1 - p);

    const charY = (1 - Math.min(1, easeP)) * rise;
    const charScale = 0.85 + Math.min(1, easeP) * 0.15;
    const charTilt = (idx % 2 === 0 ? 1 : -1) * (1 - Math.min(1, easeP)) * 0.08;

    ctx.save();
    ctx.globalAlpha *= Math.min(1, p * 1.5);
    ctx.translate(curX + charWidth / 2, charY);
    ctx.scale(charScale, charScale);
    ctx.rotate(charTilt);

    ctx.shadowColor = layer.shadow?.color ?? 'rgba(40, 8, 14, 0.42)';
    ctx.shadowBlur = layer.shadow?.blur ?? 6;
    ctx.shadowOffsetY = layer.shadow?.offsetY ?? 2;
    ctx.fillStyle = grad;
    ctx.textAlign = 'center';

    if (strokeWidth > 0) {
      ctx.strokeStyle = grad;
      ctx.lineWidth = strokeWidth;
      ctx.lineJoin = 'round';
      ctx.strokeText(char, 0, 0);
    }
    ctx.fillText(char, 0, 0);

    ctx.restore();
    curX += charWidth;
  });

  // Specular Veo sweep across letters
  if (time >= anim.start + spread) {
    const sweepPeriod = 3.2;
    const elapsed = time - anim.start - spread;
    const sweepPhase = (elapsed % sweepPeriod) / sweepPeriod;
    const sweepCenter = -totalWidth * 0.6 + totalWidth * 1.8 * sweepPhase;
    const sweepWidth = Math.max(90, totalWidth * 0.35);

    const shimmerGrad = ctx.createLinearGradient(
      sweepCenter - sweepWidth,
      0,
      sweepCenter + sweepWidth,
      0
    );
    shimmerGrad.addColorStop(0.0, 'rgba(255, 235, 170, 0)');
    shimmerGrad.addColorStop(0.5, 'rgba(255, 245, 215, 0.65)');
    shimmerGrad.addColorStop(1.0, 'rgba(255, 235, 170, 0)');

    ctx.save();
    ctx.shadowColor = 'transparent';
    ctx.shadowBlur = 0;
    ctx.shadowOffsetY = 0;
    ctx.globalCompositeOperation = 'source-atop';
    ctx.fillStyle = shimmerGrad;
    ctx.textAlign = 'center';
    if (strokeWidth > 0) {
      ctx.strokeStyle = shimmerGrad;
      ctx.lineWidth = strokeWidth;
      ctx.lineJoin = 'round';
      ctx.strokeText(text, 0, 0);
    }
    ctx.fillText(text, 0, 0);
    ctx.restore();
  }

  // Animated sparkler embers & twinkling firecracker stars around calligraphy
  if (layer.sparkle && time >= anim.start + 0.15) {
    drawSparklerEmbers(ctx, totalWidth, size, time, anim.start);
  }

  ctx.restore();
}

function drawGoldShimmer(
  ctx: CanvasRenderingContext2D,
  text: string,
  layer: Extract<Layer, { type: 'text' }>,
  size: number,
  theme: Theme,
  time: number
) {
  const anim = layer.animation!;
  const p = Math.max(0, Math.min(1, (time - anim.start) / anim.duration));
  const easeP = 1 - Math.pow(1 - p, 3);

  // Subtle ambient drift after arrival
  const ambientScale = p >= 1 ? 1.0 + Math.sin((time - anim.start) * 1.4) * 0.008 : 1.0;
  const ambientY = p >= 1 ? Math.sin((time - anim.start) * 1.6) * 1.2 : 0;

  ctx.save();
  ctx.scale(ambientScale, ambientScale);
  ctx.translate(0, ambientY);

  const grad = ctx.createLinearGradient(0, -size * 0.55, 0, size * 0.55);
  grad.addColorStop(0.0, theme.colors.primary);
  grad.addColorStop(0.3, theme.colors.accent);
  grad.addColorStop(0.7, theme.colors.secondary);
  grad.addColorStop(1.0, theme.colors.primary);

  const strokeWidth = layer.weight >= 600 ? Math.max(1.8, size * 0.028) : 0;
  // Tracking contracts from wide shimmer into crisp formation
  const trackingContract = (1 - easeP) * 8;
  const currentSpacing = (layer.letterSpacing ?? 0) + trackingContract;

  ctx.shadowColor = layer.shadow?.color ?? 'rgba(40, 8, 14, 0.42)';
  ctx.shadowBlur = layer.shadow?.blur ?? 6;
  ctx.shadowOffsetY = layer.shadow?.offsetY ?? 2;
  ctx.globalAlpha *= easeP;

  ctx.fillStyle = grad;
  if (strokeWidth > 0) {
    ctx.strokeStyle = grad;
    ctx.lineWidth = strokeWidth;
    ctx.lineJoin = 'round';
    drawSpacedText(ctx, text, 0, 0, currentSpacing, 'stroke');
  }
  drawSpacedText(ctx, text, 0, 0, currentSpacing, 'fill');

  // Specular travelling light beam with source-atop clipping
  if (time >= anim.start + 0.3) {
    const totalWidth = measureSpacedText(ctx, text, currentSpacing);
    const startX = ctx.textAlign === 'center' ? -totalWidth / 2 : 0;
    const sweepPeriod = 3.5;
    const elapsed = time - anim.start - 0.3;
    const sweepPhase = (elapsed % sweepPeriod) / sweepPeriod;
    const sweepCenter = startX - totalWidth * 0.35 + totalWidth * 1.7 * sweepPhase;
    const sweepWidth = Math.max(80, totalWidth * 0.35);

    const shimmerGrad = ctx.createLinearGradient(
      sweepCenter - sweepWidth,
      0,
      sweepCenter + sweepWidth,
      0
    );
    shimmerGrad.addColorStop(0.0, 'rgba(255, 235, 170, 0)');
    shimmerGrad.addColorStop(0.5, 'rgba(255, 245, 215, 0.65)');
    shimmerGrad.addColorStop(1.0, 'rgba(255, 235, 170, 0)');

    ctx.save();
    ctx.shadowColor = 'transparent';
    ctx.shadowBlur = 0;
    ctx.shadowOffsetY = 0;
    ctx.globalCompositeOperation = 'source-atop';
    ctx.fillStyle = shimmerGrad;
    if (strokeWidth > 0) {
      ctx.strokeStyle = shimmerGrad;
      ctx.lineWidth = strokeWidth;
      ctx.lineJoin = 'round';
      drawSpacedText(ctx, text, 0, 0, currentSpacing, 'stroke');
    }
    drawSpacedText(ctx, text, 0, 0, currentSpacing, 'fill');
    ctx.restore();
  }

  ctx.restore();
}

function drawText(
  ctx: CanvasRenderingContext2D,
  layer: Extract<Layer, { type: 'text' }>,
  data: TemplateData,
  theme: Theme,
  time: number
) {
  let text = resolveContent(layer.content, data);
  if (layer.id === 'date' && (!text || text === '{date}')) {
    text = formatDate(String(data.date || data.eventDateTime || ''));
  }
  if (!text || (layer.id === 'extra' && !data.extraEnabled)) return;

  const animation = state(layer.animation, time);
  if (animation.opacity <= 0.001) return;

  const fontFam = getLayerFont(layer, data);
  const baseSize = layer.sizeRatio * ctx.canvas.width;
  const currentSpacing = (layer.letterSpacing ?? 0) + (animation.tracking ?? 0);
  const fontTemplate = `${layer.weight} ${baseSize}px "${fontFam}"`;
  const size = fitText(
    ctx,
    text,
    fontTemplate,
    (layer.maxWidthRatio ?? 1) * ctx.canvas.width,
    baseSize,
    currentSpacing
  );

  ctx.save();
  ctx.globalAlpha = animation.opacity;
  ctx.translate(layer.x * ctx.canvas.width, layer.y * ctx.canvas.height + animation.y);
  if (layer.rotation) {
    ctx.rotate((layer.rotation * Math.PI) / 180);
  }
  ctx.scale(animation.scale, animation.scale);

  ctx.textAlign = layer.align;
  ctx.textBaseline = 'middle';
  ctx.font = `${layer.weight} ${size}px "${fontFam}"`;

  // Use specialized Calligraphy Wave animation
  if (layer.animation?.kind === 'calligraphyWave') {
    drawCalligraphyWave(ctx, text, layer, size, theme, time);
    ctx.restore();
    return;
  }

  // Use specialized Letter Stagger animation
  if (layer.animation?.kind === 'letterStagger') {
    drawLetterStagger(ctx, text, layer, size, theme, time);
    ctx.restore();
    return;
  }

  // Use specialized Gold Shimmer animation
  if (layer.animation?.kind === 'goldShimmer') {
    drawGoldShimmer(ctx, text, layer, size, theme, time);
    ctx.restore();
    return;
  }

  // Draw royal text with custom fill / multi-layered gradient and Veo specular sweep
  const lines = text.split('\n');
  lines.forEach((line, index) => {
    const y = (index - (lines.length - 1) / 2) * size * (layer.lineHeight ?? 1.15);

    // 1. Build fill style based on layer.fill or theme colors
    let fillStyle: string | CanvasGradient;
    if (typeof layer.fill === 'string') {
      fillStyle = color(layer.fill, theme);
    } else if (layer.fill && typeof layer.fill === 'object' && 'from' in layer.fill) {
      const grad = ctx.createLinearGradient(0, y - size * 0.55, 0, y + size * 0.55);
      grad.addColorStop(0.0, color(layer.fill.from, theme));
      grad.addColorStop(1.0, color(layer.fill.to, theme));
      fillStyle = grad;
    } else {
      const grad = ctx.createLinearGradient(0, y - size * 0.55, 0, y + size * 0.55);
      grad.addColorStop(0.0, theme.colors.primary);
      grad.addColorStop(0.35, theme.colors.accent);
      grad.addColorStop(0.7, theme.colors.secondary);
      grad.addColorStop(1.0, theme.colors.primary);
      fillStyle = grad;
    }

    const strokeWidth = layer.weight >= 600 ? Math.max(1.8, size * 0.028) : 0;

    // 2. High-contrast shadow
    ctx.save();
    ctx.shadowColor = layer.shadow?.color ?? 'rgba(40, 8, 14, 0.40)';
    ctx.shadowBlur = layer.shadow?.blur ?? 6;
    ctx.shadowOffsetY = layer.shadow?.offsetY ?? 2;
    ctx.fillStyle = fillStyle;
    if (strokeWidth > 0) {
      ctx.strokeStyle = fillStyle;
      ctx.lineWidth = strokeWidth;
      ctx.lineJoin = 'round';
      drawSpacedText(ctx, line, 0, y, currentSpacing, 'stroke');
    }
    drawSpacedText(ctx, line, 0, y, currentSpacing, 'fill');
    ctx.restore();

    // 3. Veo Specular Light Sweep (source-atop to shine cleanly on text)
    if (layer.shimmer && time >= (layer.animation?.start ?? 0)) {
      const totalWidth = measureSpacedText(ctx, line, currentSpacing);
      const startX = ctx.textAlign === 'center' ? -totalWidth / 2 : 0;
      const sweepPeriod = 3.6;
      const elapsed = Math.max(0, time - (layer.animation?.start ?? 0));
      const sweepPhase = (elapsed % sweepPeriod) / sweepPeriod;
      const sweepCenter = startX - totalWidth * 0.35 + totalWidth * 1.7 * sweepPhase;
      const sweepWidth = Math.max(70, totalWidth * 0.35);

      const shimmerGrad = ctx.createLinearGradient(
        sweepCenter - sweepWidth,
        0,
        sweepCenter + sweepWidth,
        0
      );
      shimmerGrad.addColorStop(0.0, 'rgba(255, 235, 170, 0)');
      shimmerGrad.addColorStop(0.5, 'rgba(255, 245, 215, 0.65)');
      shimmerGrad.addColorStop(1.0, 'rgba(255, 235, 170, 0)');

      ctx.save();
      ctx.shadowColor = 'transparent';
      ctx.shadowBlur = 0;
      ctx.shadowOffsetY = 0;
      ctx.globalCompositeOperation = 'source-atop';
      ctx.fillStyle = shimmerGrad;
      if (strokeWidth > 0) {
        ctx.strokeStyle = shimmerGrad;
        ctx.lineWidth = strokeWidth;
        ctx.lineJoin = 'round';
        drawSpacedText(ctx, line, 0, y, currentSpacing, 'stroke');
      }
      drawSpacedText(ctx, line, 0, y, currentSpacing, 'fill');
      ctx.restore();
    }
  });

  ctx.restore();
}

export function preloadImage(src: string): Promise<void> {
  if (!src || typeof Image === 'undefined') return Promise.resolve();
  const cached = imageCache.get(src);
  if (cached && cached.complete && cached.naturalWidth > 0) return Promise.resolve();
  return new Promise((resolve) => {
    const img = cached ?? new Image();
    img.onload = () => resolve();
    img.onerror = () => resolve();
    img.src = src;
    imageCache.set(src, img);
  });
}

export async function loadTemplateFonts(template: Template) {
  if (typeof document !== 'undefined') {
    await Promise.allSettled(
      template.fonts.map(async (font) => {
        const weight = font.weights[0] || 400;
        await document.fonts.load(`${weight} 32px "${font.family}"`);
      })
    );
    await document.fonts.ready;
  }
}

export interface DrawFrameOptions {
  showWatermark?: boolean;
  clear?: boolean;
}

export function drawFrame(
  ctx: CanvasRenderingContext2D,
  template: Template,
  data: TemplateData,
  theme: Theme,
  time: number,
  opts: DrawFrameOptions = {}
) {
  if (opts.clear !== false) {
    ctx.clearRect(0, 0, ctx.canvas.width, ctx.canvas.height);
  }
  ctx.beginPath();
  ctx.save();

  if (template.reel && time >= template.reel.introDuration) {
    drawReelFrame(ctx, template, data, theme, time);
    ctx.restore();
    if (opts.showWatermark) drawWatermark(ctx);
    return;
  }

  // Subtle majestic camera drift
  if (template.camera && time >= template.camera.start) {
    const duration = template.camera.end - template.camera.start;
    const amount = ease(Math.min(1, (time - template.camera.start) / duration), template.camera.easing);
    const scale = template.camera.from + (template.camera.to - template.camera.from) * amount;
    const ox = template.camera.origin[0] * ctx.canvas.width;
    const oy = template.camera.origin[1] * ctx.canvas.height;
    ctx.translate(ox, oy);
    ctx.scale(scale, scale);
    ctx.translate(-ox, -oy);
  }

  template.layers.forEach((layer) => {
    if (layer.type === 'text') {
      drawText(ctx, layer, data, theme, time);
    }
    if (layer.type === 'ornament') {
      const item = state(layer.animation, time);
      if (item.opacity <= 0.001) return;

      const path = new Path2D(layer.svgPath);
      const width = layer.widthRatio * ctx.canvas.width;
      const scale = width / 400;

      ctx.save();
      ctx.globalAlpha = item.opacity;
      ctx.translate(layer.x * ctx.canvas.width, layer.y * ctx.canvas.height);
      ctx.scale(item.scaleX, 1);
      // Vertically and horizontally center the ornament around its (200, 40) anchor point
      ctx.translate(-width / 2, -40 * scale);
      ctx.scale(scale, scale);

      // Deep, clear shadow for ornament on light background
      ctx.shadowColor = 'rgba(40, 8, 14, 0.40)';
      ctx.shadowBlur = 6;
      ctx.strokeStyle = color(layer.color, theme);
      ctx.lineWidth = 2.4;
      ctx.stroke(path);

      // Center sparkling diamond star in gold
      if (time >= (layer.animation?.start ?? 0) + (layer.animation?.duration ?? 1) * 0.4) {
        const pulse = 1.0 + Math.sin(time * 3) * 0.15;
        ctx.fillStyle = '#FFE082';
        ctx.shadowColor = '#D4AF37';
        ctx.shadowBlur = 8 * pulse;
        ctx.beginPath();
        ctx.arc(200, 40, 3.2 * pulse, 0, Math.PI * 2);
        ctx.fill();
      }

      ctx.restore();
    }
    if (layer.type === 'image') {
      const resolvedSrc = resolveContent(layer.src, data);
      if (!resolvedSrc) return;

      const item = state(layer.animation, time);
      if (item.opacity <= 0.001) return;

      let image = imageCache.get(resolvedSrc);
      if (!image) {
        image = new Image();
        image.src = resolvedSrc;
        imageCache.set(resolvedSrc, image);
      }
      if (image.complete && image.naturalWidth) {
        const w = layer.widthRatio * ctx.canvas.width;
        const h =
          layer.shape === 'rect' && layer.heightRatio !== undefined
            ? layer.heightRatio * ctx.canvas.height
            : w;
        const rx = -w / 2;
        const ry = -h / 2;

        // Cover-crop source image into target aspect ratio (w / h) without stretching
        const iw = image.naturalWidth;
        const ih = image.naturalHeight;
        const targetRatio = w / h;
        const srcRatio = iw / ih;
        let sw = iw;
        let sh = ih;
        let sx = 0;
        let sy = 0;
        if (srcRatio > targetRatio) {
          sw = ih * targetRatio;
          sx = (iw - sw) / 2;
        } else {
          sh = iw / targetRatio;
          sy = (ih - sh) / 2;
        }

        const scaleFactor = ctx.canvas.width / 1080;
        const cornerRadius =
          layer.shape === 'circle'
            ? Math.min(w, h) / 2
            : (layer.borderRadius ?? (layer.shape === 'rect' || layer.shape === 'square' ? 16 : 0)) *
              scaleFactor;

        const traceShapePath = () => {
          ctx.beginPath();
          if (layer.shape === 'circle') {
            ctx.arc(0, 0, Math.min(w, h) / 2, 0, Math.PI * 2);
          } else if (cornerRadius > 0) {
            ctx.roundRect(rx, ry, w, h, cornerRadius);
          } else {
            ctx.rect(rx, ry, w, h);
          }
        };

        const isCinematicPhoto = layer.animation?.kind === 'cinematicReveal';
        const outerScale = isCinematicPhoto ? 1 : item.scale;
        const outerY = isCinematicPhoto ? 0 : item.y;
        const innerZoom = isCinematicPhoto ? Math.max(1, 1 + (item.scale - 1) * 2.2) : 1;

        ctx.save();
        ctx.globalAlpha = item.opacity;
        ctx.translate(layer.x * ctx.canvas.width, layer.y * ctx.canvas.height + outerY);
        ctx.scale(outerScale, outerScale);
        ctx.rotate(item.rotation);

        if (layer.shadow) {
          ctx.save();
          ctx.shadowColor = layer.shadow.color;
          ctx.shadowBlur = layer.shadow.blur * scaleFactor;
          ctx.shadowOffsetX = (layer.shadow.offsetX ?? 0) * scaleFactor;
          ctx.shadowOffsetY = (layer.shadow.offsetY ?? 4) * scaleFactor;
          ctx.fillStyle = '#000';
          traceShapePath();
          ctx.fill();
          ctx.restore();
        }

        ctx.save();
        traceShapePath();
        ctx.clip();
        ctx.drawImage(
          image,
          sx,
          sy,
          sw,
          sh,
          rx * innerZoom,
          ry * innerZoom,
          w * innerZoom,
          h * innerZoom
        );
        ctx.restore();

        if (layer.border) {
          ctx.strokeStyle = color(layer.border.color, theme);
          ctx.lineWidth = (layer.border.width ?? 6) * scaleFactor;
          traceShapePath();
          ctx.stroke();
        }

        if (layer.shimmer && time >= (layer.animation?.start ?? 0)) {
          if (layer.shape === 'circle') {
            const angle = (time - (layer.animation?.start ?? 0)) * 1.4;
            ctx.save();
            ctx.strokeStyle = 'rgba(255, 250, 220, 0.78)';
            ctx.lineWidth = Math.max(2, (layer.border?.width ?? 6) * 0.65 * scaleFactor);
            ctx.lineCap = 'round';
            ctx.beginPath();
            ctx.arc(0, 0, Math.min(w, h) / 2, angle, angle + 0.9);
            ctx.stroke();
            ctx.restore();
          } else {
            const sweepPeriod = 3.6;
            const elapsed = Math.max(0, time - (layer.animation?.start ?? 0));
            const phase = (elapsed % sweepPeriod) / sweepPeriod;
            const sweepX = rx - w * 0.4 + w * 1.8 * phase;
            const beamW = Math.max(40, w * 0.25);
            const grad = ctx.createLinearGradient(sweepX - beamW, ry, sweepX + beamW, ry + h);
            grad.addColorStop(0, 'rgba(255, 255, 245, 0)');
            grad.addColorStop(0.5, 'rgba(255, 255, 245, 0.32)');
            grad.addColorStop(1, 'rgba(255, 255, 245, 0)');
            ctx.save();
            traceShapePath();
            ctx.clip();
            ctx.fillStyle = grad;
            ctx.fillRect(rx, ry, w, h);
            ctx.restore();
          }
        }

        if (layer.sparkle && time >= (layer.animation?.start ?? 0) + 0.15) {
          drawSparklerEmbers(ctx, w * 0.9, h * 0.85, time, layer.animation?.start ?? 0);
        }

        ctx.restore();
      }
    }
  });

  ctx.restore();
  if (opts.showWatermark) drawWatermark(ctx);
}

export function drawWatermark(ctx: CanvasRenderingContext2D) {
  ctx.save();
  ctx.globalAlpha = 0.12;
  ctx.translate(ctx.canvas.width / 2, ctx.canvas.height / 2);
  ctx.rotate(-0.45);
  ctx.font = '600 30px Cinzel';
  ctx.fillStyle = '#fff';
  for (let y = -ctx.canvas.height; y < ctx.canvas.height; y += 160) {
    for (let x = -ctx.canvas.width; x < ctx.canvas.width; x += 380) {
      ctx.fillText('CARDBHARAT PREVIEW', x, y);
    }
  }
  ctx.restore();
  ctx.save();
  ctx.globalAlpha = 0.88;
  ctx.fillStyle = '#14090acc';
  ctx.beginPath();
  ctx.roundRect(32, 32, 360, 48, 24);
  ctx.fill();
  ctx.fillStyle = '#fdfaf4';
  ctx.font = '600 16px Cinzel';
  ctx.fillText('CARDBHARAT CINEMATIC PREVIEW', 48, 62);
  ctx.restore();
}
