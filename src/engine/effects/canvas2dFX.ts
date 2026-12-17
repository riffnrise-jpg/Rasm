import type { ReelOverlayEffect } from './types';

export function easeOutCubic(x: number): number {
  const t = Math.max(0, Math.min(1, x));
  return 1 - Math.pow(1 - t, 3);
}

export function easeOutExpo(x: number): number {
  const t = Math.max(0, Math.min(1, x));
  return t === 1 ? 1 : 1 - Math.pow(2, -10 * t);
}

export function easeInOutCubic(x: number): number {
  const t = Math.max(0, Math.min(1, x));
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
}

export function easeOutBack(x: number): number {
  const t = Math.max(0, Math.min(1, x));
  const c1 = 1.70158;
  const c3 = c1 + 1;
  return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2);
}

export function drawCoverPhoto(
  ctx: CanvasRenderingContext2D,
  img: HTMLImageElement,
  scale = 1,
  offsetX = 0,
  offsetY = 0,
  tilt = 0
) {
  const cw = ctx.canvas.width;
  const ch = ctx.canvas.height;
  const iw = img.naturalWidth;
  const ih = img.naturalHeight;

  const canvasRatio = cw / ch;
  const imgRatio = iw / ih;
  let sw = iw;
  let sh = ih;
  let sx = 0;
  let sy = 0;

  if (imgRatio > canvasRatio) {
    sw = ih * canvasRatio;
    sx = (iw - sw) / 2;
  } else {
    sh = iw / canvasRatio;
    sy = (ih - sh) * 0.34;
  }

  ctx.save();
  ctx.translate(cw / 2 + offsetX, ch / 2 + offsetY);
  if (tilt) ctx.rotate(tilt);
  ctx.scale(scale, scale);
  ctx.drawImage(img, sx, sy, sw, sh, -cw / 2, -ch / 2, cw, ch);
  ctx.restore();
}

export function drawCoverCard(
  ctx: CanvasRenderingContext2D,
  img: HTMLImageElement,
  x: number,
  y: number,
  w: number,
  h: number,
  options: {
    radius?: number;
    borderColor?: string;
    borderWidth?: number;
    shadow?: boolean;
    tilt?: number;
    alpha?: number;
    innerZoom?: number;
    polaroidFrame?: boolean;
  } = {}
) {
  const {
    radius = 18,
    borderColor = '#E5B83B',
    borderWidth = 3,
    shadow = true,
    tilt = 0,
    alpha = 1,
    innerZoom = 1,
    polaroidFrame = false,
  } = options;

  const iw = img.naturalWidth;
  const ih = img.naturalHeight;
  const boxRatio = w / h;
  const imgRatio = iw / ih;
  let sw = iw;
  let sh = ih;
  let sx = 0;
  let sy = 0;

  if (imgRatio > boxRatio) {
    sw = ih * boxRatio;
    sx = (iw - sw) / 2;
  } else {
    sh = iw / boxRatio;
    sy = (ih - sh) * 0.34;
  }

  ctx.save();
  ctx.globalAlpha *= alpha;
  ctx.translate(x + w / 2, y + h / 2);
  if (tilt) ctx.rotate(tilt);

  if (shadow) {
    ctx.save();
    ctx.shadowColor = 'rgba(0, 0, 0, 0.58)';
    ctx.shadowBlur = Math.max(12, w * 0.06);
    ctx.shadowOffsetY = Math.max(6, h * 0.02);
    ctx.fillStyle = polaroidFrame ? '#faf5eb' : '#0a0606';
    ctx.beginPath();
    ctx.roundRect(-w / 2, -h / 2, w, h, radius);
    ctx.fill();
    ctx.restore();
  }

  if (polaroidFrame) {
    const padX = w * 0.055;
    const padTop = h * 0.04;
    const padBot = h * 0.14;
    ctx.fillStyle = '#faf5eb';
    ctx.beginPath();
    ctx.roundRect(-w / 2, -h / 2, w, h, radius);
    ctx.fill();

    ctx.save();
    ctx.beginPath();
    ctx.roundRect(-w / 2 + padX, -h / 2 + padTop, w - padX * 2, h - padTop - padBot, Math.max(4, radius * 0.4));
    ctx.clip();
    ctx.drawImage(
      img,
      sx,
      sy,
      sw,
      sh,
      (-w / 2 + padX) * innerZoom,
      (-h / 2 + padTop) * innerZoom,
      (w - padX * 2) * innerZoom,
      (h - padTop - padBot) * innerZoom
    );
    ctx.restore();

    if (borderWidth > 0) {
      ctx.strokeStyle = borderColor;
      ctx.lineWidth = Math.max(1.5, borderWidth * 0.65);
      ctx.beginPath();
      ctx.roundRect(-w / 2, -h / 2, w, h, radius);
      ctx.stroke();
    }
  } else {
    ctx.save();
    ctx.beginPath();
    ctx.roundRect(-w / 2, -h / 2, w, h, radius);
    ctx.clip();
    ctx.drawImage(
      img,
      sx,
      sy,
      sw,
      sh,
      (-w / 2) * innerZoom,
      (-h / 2) * innerZoom,
      w * innerZoom,
      h * innerZoom
    );
    ctx.restore();

    if (borderWidth > 0) {
      ctx.strokeStyle = borderColor;
      ctx.lineWidth = borderWidth;
      ctx.beginPath();
      ctx.roundRect(-w / 2, -h / 2, w, h, radius);
      ctx.stroke();
    }
  }

  ctx.restore();
}

export function drawQuadGridZoom(
  ctx: CanvasRenderingContext2D,
  photos: HTMLImageElement[],
  currIdx: number,
  p: number,
  borderColor: string,
  currScale: number
) {
  const cw = ctx.canvas.width;
  const ch = ctx.canvas.height;
  const s = cw / 1080;

  // Dimmed atmospheric backdrop
  const prevImg = photos[(currIdx - 1 + photos.length) % photos.length];
  drawCoverPhoto(ctx, prevImg, 1.08);
  ctx.fillStyle = 'rgba(10, 6, 6, 0.72)';
  ctx.fillRect(0, 0, cw, ch);

  const gap = 28 * s;
  const padX = 56 * s;
  const padY = 180 * s;
  const cellW = (cw - padX * 2 - gap) / 2;
  const cellH = (ch - padY * 2 - gap) / 2;

  const zoomPhase = Math.max(0, (p - 0.56) / 0.44);
  const zoomE = easeInOutCubic(zoomPhase);

  const slots = [
    { img: photos[(currIdx - 3 + photos.length * 2) % photos.length], col: 0, row: 0, delay: 0.0 },
    { img: photos[(currIdx - 2 + photos.length * 2) % photos.length], col: 1, row: 0, delay: 0.1 },
    { img: photos[(currIdx - 1 + photos.length * 2) % photos.length], col: 0, row: 1, delay: 0.2 },
  ];

  for (const slot of slots) {
    const enter = easeOutBack(Math.min(1, Math.max(0, (p - slot.delay) / 0.34)));
    const fadeOut = 1 - zoomE;
    if (enter <= 0.01 || fadeOut <= 0.01) continue;
    const tx = padX + slot.col * (cellW + gap);
    const ty = padY + slot.row * (cellH + gap);
    const w = cellW * (0.75 + 0.25 * enter);
    const h = cellH * (0.75 + 0.25 * enter);
    drawCoverCard(ctx, slot.img, tx + (cellW - w) / 2, ty + (cellH - h) / 2, w, h, {
      radius: 26 * s,
      borderColor,
      borderWidth: 3 * s,
      alpha: Math.min(1, enter) * fadeOut,
      innerZoom: 1.06,
    });
  }

  // Hero tile (bottom-right) snaps in then expands seamlessly to full screen
  const heroEnter = easeOutBack(Math.min(1, Math.max(0, (p - 0.28) / 0.3)));
  const startX = padX + cellW + gap;
  const startY = padY + cellH + gap;
  const x = startX * (1 - zoomE);
  const y = startY * (1 - zoomE);
  const w = cellW + (cw - cellW) * zoomE;
  const h = cellH + (ch - cellH) * zoomE;
  const scaleMod = 0.78 + 0.22 * heroEnter;

  drawCoverCard(
    ctx,
    photos[currIdx % photos.length],
    x + (w * (1 - scaleMod)) / 2,
    y + (h * (1 - scaleMod)) / 2,
    w * scaleMod,
    h * scaleMod,
    {
      radius: 26 * s * (1 - zoomE),
      borderColor,
      borderWidth: 3.5 * s * (1 - zoomE),
      alpha: Math.min(1, heroEnter * 1.4),
      innerZoom: 1 + (currScale - 1) * zoomE,
    }
  );
}

export function drawTriptychFilmstrip(
  ctx: CanvasRenderingContext2D,
  photos: HTMLImageElement[],
  currIdx: number,
  p: number,
  borderColor: string,
  currScale: number
) {
  const cw = ctx.canvas.width;
  const ch = ctx.canvas.height;
  const s = cw / 1080;

  ctx.fillStyle = '#0a0606';
  ctx.fillRect(0, 0, cw, ch);

  const expandPhase = easeInOutCubic(Math.max(0, (p - 0.54) / 0.46));
  const slideEase = easeOutExpo(Math.min(1, p / 0.62));
  const gap = 18 * s * (1 - expandPhase);
  const colW = (cw - gap * 2) / 3;

  const leftImg = photos[(currIdx - 1 + photos.length) % photos.length];
  const rightImg = photos[(currIdx + 1) % photos.length];
  const centerImg = photos[currIdx % photos.length];

  // Left and right strips slide out vertically as center widens
  const sideAlpha = 1 - expandPhase;
  if (sideAlpha > 0.02) {
    drawCoverCard(ctx, leftImg, -colW * expandPhase * 0.4, (slideEase - 1) * ch * 0.45, colW, ch, {
      radius: 16 * s,
      borderColor,
      borderWidth: 2 * s,
      shadow: false,
      alpha: sideAlpha * 0.92,
      innerZoom: 1.08,
    });
    drawCoverCard(
      ctx,
      rightImg,
      cw - colW + colW * expandPhase * 0.4,
      (1 - slideEase) * ch * 0.45,
      colW,
      ch,
      {
        radius: 16 * s,
        borderColor,
        borderWidth: 2 * s,
        shadow: false,
        alpha: sideAlpha * 0.92,
        innerZoom: 1.08,
      }
    );
  }

  const centerX = (colW + gap) * (1 - expandPhase);
  const centerW = colW + (cw - colW) * expandPhase;
  const centerY = (1 - slideEase) * -ch * 0.32 * (1 - expandPhase);
  drawCoverCard(ctx, centerImg, centerX, centerY, centerW, ch, {
    radius: 16 * s * (1 - expandPhase),
    borderColor,
    borderWidth: 3 * s * (1 - expandPhase),
    innerZoom: 1 + (currScale - 1) * expandPhase,
  });
}

export function drawPolaroidStack(
  ctx: CanvasRenderingContext2D,
  photos: HTMLImageElement[],
  currIdx: number,
  p: number,
  borderColor: string,
  currScale: number
) {
  const cw = ctx.canvas.width;
  const ch = ctx.canvas.height;
  const s = cw / 1080;

  const prevImg = photos[(currIdx - 1 + photos.length) % photos.length];
  drawCoverPhoto(ctx, prevImg, 1.12);
  ctx.fillStyle = 'rgba(10, 6, 6, 0.72)';
  ctx.fillRect(0, 0, cw, ch);

  const zoomOut = easeInOutCubic(Math.max(0, (p - 0.56) / 0.44));
  const cardW = cw * 0.72;
  const cardH = ch * 0.58;

  const backCards = [
    { img: photos[(currIdx - 2 + photos.length * 2) % photos.length], dx: -95 * s, dy: -65 * s, tilt: -0.17, delay: 0 },
    { img: prevImg, dx: 85 * s, dy: 45 * s, tilt: 0.14, delay: 0.14 },
  ];

  for (const c of backCards) {
    const enter = easeOutBack(Math.min(1, Math.max(0, (p - c.delay) / 0.32)));
    const alpha = (1 - zoomOut) * Math.min(1, enter);
    if (alpha <= 0.02) continue;
    drawCoverCard(
      ctx,
      c.img,
      (cw - cardW) / 2 + c.dx,
      (ch - cardH) / 2 + c.dy - (1 - enter) * 140 * s,
      cardW,
      cardH,
      {
        radius: 16 * s,
        borderColor,
        borderWidth: 2 * s,
        tilt: c.tilt,
        alpha,
        polaroidFrame: true,
      }
    );
  }

  const topEnter = easeOutBack(Math.min(1, Math.max(0, (p - 0.24) / 0.34)));
  const curW = cardW + (cw - cardW) * zoomOut;
  const curH = cardH + (ch - cardH) * zoomOut;
  const curX = (cw - curW) / 2;
  const curY = (ch - curH) / 2 - (1 - topEnter) * 160 * s * (1 - zoomOut);
  const tilt = -0.06 * (1 - zoomOut);

  if (zoomOut < 0.85) {
    drawCoverCard(ctx, photos[currIdx % photos.length], curX, curY, curW, curH, {
      radius: 16 * s * (1 - zoomOut),
      borderColor,
      borderWidth: 2.5 * s * (1 - zoomOut),
      tilt,
      alpha: Math.min(1, topEnter * 1.5),
      polaroidFrame: true,
      innerZoom: 1.03,
    });
  } else {
    drawCoverPhoto(ctx, photos[currIdx % photos.length], currScale, 0, 0, tilt);
  }
}

export function drawMosaic9Fill(
  ctx: CanvasRenderingContext2D,
  photos: HTMLImageElement[],
  currIdx: number,
  p: number,
  borderColor: string,
  currScale: number
) {
  const cw = ctx.canvas.width;
  const ch = ctx.canvas.height;
  const s = cw / 1080;

  ctx.fillStyle = '#0a0606';
  ctx.fillRect(0, 0, cw, ch);

  const expand = easeInOutCubic(Math.max(0, (p - 0.56) / 0.44));
  const gap = 14 * s * (1 - expand);
  const tileW = (cw - gap * 4) / 3;
  const tileH = (ch - gap * 4) / 3;

  for (let row = 0; row < 3; row++) {
    for (let col = 0; col < 3; col++) {
      if (row === 1 && col === 1) continue;
      const idx = (currIdx + row * 3 + col) % photos.length;
      const delay = ((row + col) / 4) * 0.25;
      const enter = easeOutCubic(Math.min(1, Math.max(0, (p - delay) / 0.28)));
      const alpha = enter * (1 - expand);
      if (alpha <= 0.02) continue;

      const x = gap + col * (tileW + gap);
      const y = gap + row * (tileH + gap);
      drawCoverCard(ctx, photos[idx], x, y, tileW, tileH, {
        radius: 14 * s,
        borderColor,
        borderWidth: 2 * s,
        shadow: false,
        alpha,
        innerZoom: 1.08,
      });
    }
  }

  // Center tile (1, 1) zooms into full frame
  const startX = gap + tileW + gap;
  const startY = gap + tileH + gap;
  const x = startX * (1 - expand);
  const y = startY * (1 - expand);
  const w = tileW + (cw - tileW) * expand;
  const h = tileH + (ch - tileH) * expand;
  drawCoverCard(ctx, photos[currIdx % photos.length], x, y, w, h, {
    radius: 14 * s * (1 - expand),
    borderColor,
    borderWidth: 3 * s * (1 - expand),
    innerZoom: 1 + (currScale - 1) * expand,
  });
}

export function drawNeonSplitScreen(
  ctx: CanvasRenderingContext2D,
  photos: HTMLImageElement[],
  currIdx: number,
  p: number,
  borderColor: string,
  accentColor: string,
  currScale: number
) {
  const cw = ctx.canvas.width;
  const ch = ctx.canvas.height;
  const s = cw / 1080;

  ctx.fillStyle = '#060812';
  ctx.fillRect(0, 0, cw, ch);

  const slideP = easeOutExpo(Math.min(1, p / 0.56));
  const expandP = easeInOutCubic(Math.max(0, (p - 0.54) / 0.46));

  const gap = 22 * s * (1 - expandP);
  const padX = 48 * s * (1 - expandP);
  const padY = 120 * s * (1 - expandP);
  const panelW = cw - padX * 2;
  const panelH = (ch - padY * 2 - gap) / 2;

  const topImg = photos[(currIdx - 1 + photos.length) % photos.length];
  const botImg = photos[currIdx % photos.length];

  // Top panel slides from left & fades away as hero expands
  const topAlpha = 1 - expandP;
  if (topAlpha > 0.02) {
    const topX = padX - (1 - slideP) * cw * 0.9 - expandP * 40 * s;
    drawCoverCard(ctx, topImg, topX, padY - expandP * 60 * s, panelW, panelH, {
      radius: 26 * s,
      borderColor: accentColor,
      borderWidth: 4 * s,
      alpha: topAlpha,
      innerZoom: 1.06,
    });
  }

  // Bottom hero panel slides from right, then expands seamlessly to full frame
  const startX = padX + (1 - slideP) * cw * 0.9;
  const startY = padY + panelH + gap;
  const x = startX * (1 - expandP);
  const y = startY * (1 - expandP);
  const w = panelW + (cw - panelW) * expandP;
  const h = panelH + (ch - panelH) * expandP;

  drawCoverCard(ctx, botImg, x, y, w, h, {
    radius: 26 * s * (1 - expandP),
    borderColor,
    borderWidth: 4.5 * s * (1 - expandP),
    innerZoom: 1 + (currScale - 1) * expandP,
  });
}

export function drawNeonFrameCascade(
  ctx: CanvasRenderingContext2D,
  photos: HTMLImageElement[],
  currIdx: number,
  p: number,
  borderColor: string,
  accentColor: string,
  currScale: number
) {
  const cw = ctx.canvas.width;
  const ch = ctx.canvas.height;
  const s = cw / 1080;

  const prevImg = photos[(currIdx - 1 + photos.length) % photos.length];
  drawCoverPhoto(ctx, prevImg, 1.1);
  ctx.fillStyle = 'rgba(6, 9, 20, 0.78)';
  ctx.fillRect(0, 0, cw, ch);

  const expandP = easeInOutCubic(Math.max(0, (p - 0.56) / 0.44));
  const baseW = cw * 0.68;
  const baseH = ch * 0.64;

  const layers = [
    {
      img: photos[(currIdx - 2 + photos.length * 2) % photos.length],
      dx: -90 * s,
      dy: -85 * s,
      scale: 0.88,
      color: accentColor,
      delay: 0.0,
    },
    {
      img: prevImg,
      dx: 75 * s,
      dy: 65 * s,
      scale: 0.94,
      color: borderColor,
      delay: 0.12,
    },
  ];

  for (const layer of layers) {
    const enter = easeOutBack(Math.min(1, Math.max(0, (p - layer.delay) / 0.34)));
    const alpha = (1 - expandP) * Math.min(1, enter) * 0.92;
    if (alpha <= 0.02) continue;
    const lw = baseW * layer.scale;
    const lh = baseH * layer.scale;
    const lx = (cw - lw) / 2 + layer.dx * enter;
    const ly = (ch - lh) / 2 + layer.dy * enter;
    drawCoverCard(ctx, layer.img, lx, ly, lw, lh, {
      radius: 26 * s,
      borderColor: layer.color,
      borderWidth: 4 * s,
      alpha,
      innerZoom: 1.05,
    });
  }

  // Front hero card pops forward and fills full frame
  const heroEnter = easeOutBack(Math.min(1, Math.max(0, (p - 0.22) / 0.34)));
  const curW = baseW + (cw - baseW) * expandP;
  const curH = baseH + (ch - baseH) * expandP;
  const scaleMod = 0.82 + 0.18 * heroEnter;
  const w = curW * (expandP > 0 ? expandP + (1 - expandP) * scaleMod : scaleMod);
  const h = curH * (expandP > 0 ? expandP + (1 - expandP) * scaleMod : scaleMod);
  drawCoverCard(ctx, photos[currIdx % photos.length], (cw - w) / 2, (ch - h) / 2, w, h, {
    radius: 26 * s * (1 - expandP),
    borderColor,
    borderWidth: 5 * s * (1 - expandP),
    alpha: Math.min(1, heroEnter * 1.4),
    innerZoom: 1 + (currScale - 1) * expandP,
  });
}

export function drawMaskTransition2D(
  ctx: CanvasRenderingContext2D,
  kind: 'multiSlitCurtain' | 'diagonalRibbonCut' | 'starburstIris' | 'diamondMask' | 'irisMask',
  prevImg: HTMLImageElement,
  currImg: HTMLImageElement,
  p: number,
  borderColor: string,
  currScale: number,
  tilt: number
) {
  const cw = ctx.canvas.width;
  const ch = ctx.canvas.height;
  const s = cw / 1080;
  const expoP = easeOutExpo(p);

  drawCoverPhoto(ctx, prevImg, 1.04);

  if (kind === 'multiSlitCurtain') {
    const slits = 5;
    const slitW = cw / slits;
    for (let i = 0; i < slits; i++) {
      const localP = easeOutExpo(Math.max(0, Math.min(1, (p - i * 0.07) / 0.68)));
      if (localP <= 0.005) continue;
      const h = ch * localP;
      const y = i % 2 === 0 ? 0 : ch - h;
      ctx.save();
      ctx.beginPath();
      ctx.rect(i * slitW, y, slitW + 1, h);
      ctx.clip();
      drawCoverPhoto(ctx, currImg, currScale, 0, 0, tilt);
      ctx.restore();
    }
    return;
  }

  if (kind === 'diagonalRibbonCut') {
    const bands = 4;
    const bandH = ch / bands;
    for (let i = 0; i < bands; i++) {
      const localP = easeOutExpo(Math.max(0, Math.min(1, (p - i * 0.08) / 0.65)));
      if (localP <= 0.005) continue;
      const y0 = i * bandH;
      const y1 = y0 + bandH + 2;
      const dir = i % 2 === 0 ? 1 : -1;
      const reach = cw * 1.35 * localP;
      ctx.save();
      ctx.beginPath();
      if (dir > 0) {
        ctx.moveTo(0, y0);
        ctx.lineTo(reach, y0);
        ctx.lineTo(reach - bandH * 0.45, y1);
        ctx.lineTo(0, y1);
      } else {
        ctx.moveTo(cw, y0);
        ctx.lineTo(cw - reach, y0);
        ctx.lineTo(cw - reach + bandH * 0.45, y1);
        ctx.lineTo(cw, y1);
      }
      ctx.closePath();
      ctx.clip();
      drawCoverPhoto(ctx, currImg, currScale, 0, 0, tilt);
      ctx.restore();
    }
    return;
  }

  if (kind === 'starburstIris') {
    const rays = 12;
    const outerR = Math.hypot(cw, ch) * 0.72 * expoP;
    const innerR = outerR * (0.45 + 0.55 * expoP);
    ctx.save();
    ctx.beginPath();
    for (let i = 0; i < rays * 2; i++) {
      const ang = (i * Math.PI) / rays + (1 - p) * 0.55;
      const rad = i % 2 === 0 ? outerR : innerR;
      const px = cw / 2 + Math.cos(ang) * rad;
      const py = ch / 2 + Math.sin(ang) * rad;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.closePath();
    ctx.clip();
    drawCoverPhoto(ctx, currImg, currScale, 0, 0, tilt);
    ctx.restore();

    ctx.save();
    ctx.strokeStyle = borderColor;
    ctx.globalAlpha = (1 - p) * 0.8;
    ctx.lineWidth = 6 * s;
    ctx.beginPath();
    for (let i = 0; i < rays * 2; i++) {
      const ang = (i * Math.PI) / rays + (1 - p) * 0.55;
      const rad = i % 2 === 0 ? outerR : innerR;
      const px = cw / 2 + Math.cos(ang) * rad;
      const py = ch / 2 + Math.sin(ang) * rad;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.closePath();
    ctx.stroke();
    ctx.restore();
    return;
  }

  if (kind === 'diamondMask') {
    const span = Math.max(cw, ch) * 1.35 * expoP;
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(cw / 2, ch / 2 - span);
    ctx.lineTo(cw / 2 + span, ch / 2);
    ctx.lineTo(cw / 2, ch / 2 + span);
    ctx.lineTo(cw / 2 - span, ch / 2);
    ctx.closePath();
    ctx.clip();
    drawCoverPhoto(ctx, currImg, currScale, 0, 0, tilt);
    ctx.restore();
    return;
  }

  // irisMask
  const maxR = Math.hypot(cw, ch) * 0.55;
  const r = expoP * maxR;
  ctx.save();
  ctx.beginPath();
  ctx.arc(cw / 2, ch / 2, r, 0, Math.PI * 2);
  ctx.clip();
  drawCoverPhoto(ctx, currImg, currScale, 0, 0, tilt);
  ctx.restore();

  ctx.save();
  ctx.strokeStyle = `rgba(255, 224, 130, ${(1 - p) * 0.85})`;
  ctx.lineWidth = 8 * s;
  ctx.beginPath();
  ctx.arc(cw / 2, ch / 2, r, 0, Math.PI * 2);
  ctx.stroke();
  ctx.restore();
}

export function drawModernOverlays(
  ctx: CanvasRenderingContext2D,
  effects: ReelOverlayEffect[],
  time: number,
  localT: number,
  accentHex: string,
  secondaryHex = '#E5B83B'
) {
  const cw = ctx.canvas.width;
  const ch = ctx.canvas.height;
  const s = cw / 1080;

  // Crisp beat-drop flash
  if (localT < 0.22) {
    const flashAlpha = Math.pow(1 - localT / 0.22, 2.1) * 0.42;
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    ctx.fillStyle = `rgba(255, 244, 214, ${flashAlpha})`;
    ctx.fillRect(0, 0, cw, ch);
    ctx.restore();
  }

  if (effects.includes('filmBurnLeak')) {
    const cornerX = cw * (0.1 + 0.8 * (0.5 + 0.5 * Math.sin(time * 0.8)));
    const cornerY = ch * (0.12 + 0.72 * (0.5 + 0.5 * Math.cos(time * 0.6)));
    const burnGrad = ctx.createRadialGradient(cornerX, cornerY, 0, cornerX, cornerY, cw * 0.72);
    burnGrad.addColorStop(0, 'rgba(255, 198, 110, 0.2)');
    burnGrad.addColorStop(0.45, 'rgba(225, 92, 65, 0.1)');
    burnGrad.addColorStop(1, 'rgba(225, 92, 65, 0)');
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    ctx.fillStyle = burnGrad;
    ctx.fillRect(0, 0, cw, ch);
    ctx.restore();
  }

  if (effects.includes('anamorphicStreak') && localT < 0.34) {
    const p = 1 - localT / 0.34;
    const streakY = ch * (0.28 + 0.44 * ((Math.sin(time * 1.9) + 1) * 0.5));
    const streak = ctx.createLinearGradient(0, streakY - 22 * s, 0, streakY + 22 * s);
    streak.addColorStop(0, 'rgba(255, 224, 140, 0)');
    streak.addColorStop(0.5, `rgba(255, 232, 175, ${0.42 * p})`);
    streak.addColorStop(1, 'rgba(255, 224, 140, 0)');
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    ctx.fillStyle = streak;
    ctx.fillRect(0, streakY - 22 * s, cw, 44 * s);
    ctx.restore();
  }

  if (effects.includes('confettiBokeh')) {
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    for (let i = 0; i < 16; i++) {
      const seed = i * 19.37;
      const speed = 0.08 + (i % 4) * 0.025;
      const x = ((Math.sin(seed) * 0.5 + 0.5) * 0.9 + 0.05 + Math.sin(time * 1.1 + seed) * 0.03) * cw;
      const y = (((time * speed + (seed % 1)) % 1.15) - 0.08) * ch;
      const size = (4 + (i % 5) * 2.5) * s;
      const alpha = 0.25 + 0.25 * Math.sin(time * 3.5 + seed);

      ctx.save();
      ctx.globalAlpha = Math.max(0.08, alpha);
      ctx.translate(x, y);
      if (i % 3 === 0) {
        ctx.fillStyle = accentHex;
        ctx.beginPath();
        ctx.arc(0, 0, size * 1.6, 0, Math.PI * 2);
        ctx.fill();
      } else {
        ctx.rotate(time * (1.8 + (i % 3)) + seed);
        ctx.fillStyle = i % 2 === 0 ? '#FFE29A' : '#F3A7B8';
        ctx.fillRect(-size, -size * 0.45, size * 2, size * 0.9);
      }
      ctx.restore();
    }
    ctx.restore();
  }

  if (effects.includes('prismDust')) {
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    for (let i = 0; i < 14; i++) {
      const seed = i * 41.73;
      const px = ((Math.sin(seed * 2.1) * 0.5 + 0.5) * cw + Math.cos(time * 0.7 + seed) * 28 * s) % cw;
      const py = (((1 - ((time * 0.06 + (seed % 1)) % 1)) * 1.08) - 0.04) * ch;
      const rad = (1.6 + (i % 3) * 1.1) * s;
      const twinkle = 0.25 + 0.5 * Math.pow(0.5 + 0.5 * Math.sin(time * 4.5 + seed), 2);
      ctx.globalAlpha = twinkle;
      ctx.fillStyle = '#FFF7DB';
      ctx.beginPath();
      ctx.arc(px, py, rad, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  if (effects.includes('neonLaserGrid')) {
    // Diagonal cyberpunk neon laser streaks pulsing on beat drops
    const pulse = localT < 0.35 ? 1 - localT / 0.35 : 0.16;
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    const topGlow = ctx.createRadialGradient(cw * 0.15, ch * 0.1, 0, cw * 0.15, ch * 0.1, cw * 0.65);
    topGlow.addColorStop(0, `${secondaryHex}44`);
    topGlow.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.globalAlpha = 0.45 + pulse * 0.45;
    ctx.fillStyle = topGlow;
    ctx.fillRect(0, 0, cw, ch);

    const botGlow = ctx.createRadialGradient(cw * 0.85, ch * 0.88, 0, cw * 0.85, ch * 0.88, cw * 0.65);
    botGlow.addColorStop(0, `${accentHex}40`);
    botGlow.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = botGlow;
    ctx.fillRect(0, 0, cw, ch);

    if (localT < 0.28) {
      const sweepP = localT / 0.28;
      const y = ch * (0.15 + sweepP * 0.72);
      ctx.globalAlpha = (1 - sweepP) * 0.6;
      ctx.strokeStyle = secondaryHex;
      ctx.lineWidth = 3 * s;
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(cw, y - 90 * s);
      ctx.stroke();
    }
    ctx.restore();
  }

  if (effects.includes('cyberSparks')) {
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    for (let i = 0; i < 18; i++) {
      const seed = i * 29.11;
      const sx = ((Math.sin(seed * 1.7) * 0.5 + 0.5) * cw + Math.sin(time * 2.1 + seed) * 32 * s) % cw;
      const sy = (((1 - ((time * (0.11 + (i % 3) * 0.03) + (seed % 1)) % 1)) * 1.1) - 0.05) * ch;
      const len = (10 + (i % 4) * 6) * s;
      ctx.globalAlpha = 0.35 + 0.4 * Math.sin(time * 5 + seed);
      ctx.strokeStyle = i % 2 === 0 ? secondaryHex : accentHex;
      ctx.lineWidth = 2.2 * s;
      ctx.beginPath();
      ctx.moveTo(sx, sy);
      ctx.lineTo(sx + Math.sin(seed) * 4 * s, sy + len);
      ctx.stroke();
    }
    ctx.restore();
  }
}
