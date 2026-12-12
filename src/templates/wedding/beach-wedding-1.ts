import type { Template } from '../types';

const teal = {
  primary: '#FFF9E8', // Light Ivory Gold
  secondary: '#F0C562', // 24K Royal Gold
  accent: '#FFE29A', // Shimmer Gold
  background: '#144c54',
};

const rose = {
  primary: '#FFF3EE', // Blush Ivory
  secondary: '#ECA090', // Radiant Rose Gold
  accent: '#FFD4C8', // Champagne Rose
  background: '#5a1c22',
};

const gold = {
  primary: '#FFFFF2', // Diamond White Gold
  secondary: '#E5B83B', // Imperial 24K Gold
  accent: '#FFE695', // Golden Gleam
  background: '#1a1308',
};

// Ornate royal symmetrical filigree with center diamond star and graceful lateral flourishes
const ROYAL_DIVIDER_SVG =
  'M 200 40 C 175 24, 145 20, 115 32 C 85 44, 60 55, 30 40 L 8 40 ' +
  'M 90 34 C 75 20, 58 20, 44 34 ' +
  'M 142 28 C 132 16, 116 16, 106 28 ' +
  'M 200 40 C 225 24, 255 20, 285 32 C 315 44, 340 55, 370 40 L 392 40 ' +
  'M 310 34 C 325 20, 342 20, 356 34 ' +
  'M 258 28 C 268 16, 284 16, 294 28 ' +
  'M 200 22 L 206 35 L 219 40 L 206 45 L 200 58 L 194 45 L 181 40 L 194 35 Z';

export const beachWeddingTemplate: Template = {
  slug: 'beach-wedding-1',
  name: 'Riddhi Royal Beach',
  category: 'Wedding',
  price: 449,
  originalPrice: 900,
  videoSrc: '/templates/beach-wedding-1/video.mp4',
  width: 1080,
  height: 1920,
  fps: 30,
  posterTime: 5,
  fonts: [
    { family: 'Great Vibes', weights: [400] },
    { family: 'Cinzel Decorative', weights: [400, 700] },
    { family: 'Cinzel', weights: [400, 600, 700] },
    { family: 'Cormorant Garamond', weights: [400, 600] },
    { family: 'Alex Brush', weights: [400] },
    { family: 'Montserrat', weights: [400, 500, 600] },
    { family: 'Pinyon Script', weights: [400] },
  ],
  fields: [
    { key: 'heading', label: 'Heading text', type: 'text', default: 'WEDDING INVITATION', maxLength: 32 },
    { key: 'groom', label: "Groom's name", type: 'text', default: 'Riddhi', maxLength: 24 },
    { key: 'bride', label: "Bride's name", type: 'text', default: 'Shyam', maxLength: 24 },
    { key: 'date', label: 'Wedding date', type: 'date', default: '2027-01-20' },
    { key: 'extraEnabled', label: 'Add venue or time line', type: 'toggle', default: true, optional: true },
    { key: 'extra', label: 'Venue / time', type: 'text', default: 'Taj Exotica Resort & Spa, Goa', maxLength: 50, optional: true },
    {
      key: 'fontStyle',
      label: 'Calligraphy font style',
      type: 'select',
      default: 'great-vibes',
      options: [
        { label: 'Royal Calligraphy (Great Vibes)', value: 'great-vibes' },
        { label: 'Imperial Brush (Alex Brush)', value: 'alex-brush' },
        { label: 'Classic Script (Pinyon Script)', value: 'pinyon-script' },
      ],
    },
    {
      key: 'theme',
      label: 'Color theme',
      type: 'select',
      default: 'teal',
      options: [
        { label: 'Royal Teal Gold', value: 'teal' },
        { label: 'Rose Gold', value: 'rose' },
        { label: 'Imperial 24K Gold', value: 'gold' },
      ],
    },
  ],
  themes: [
    { id: 'teal', label: 'Royal Teal Gold', colors: teal },
    { id: 'rose', label: 'Rose Gold', colors: rose },
    { id: 'gold', label: 'Imperial 24K Gold', colors: gold },
  ],
  // Majestic, slow cinematic camera drift
  camera: { from: 1.04, to: 1.0, start: 0, end: 9, origin: [0.5, 0.38], easing: 'easeInOutCubic', applyToVideo: false },
  layers: [
    {
      type: 'text',
      id: 'heading',
      content: '{heading}',
      fontFamily: 'Cinzel Decorative',
      sizeRatio: 0.038,
      weight: 700,
      align: 'center',
      x: 0.5,
      y: 0.20,
      letterSpacing: 6,
      maxWidthRatio: 0.88,
      lineHeight: 1.2,
      fill: { from: 'primary', to: 'secondary' },
      shadow: { color: 'rgba(8, 4, 1, 0.92)', blur: 18 },
      glow: { color: 'rgba(255, 215, 106, 0.5)', blur: 20 },
      shimmer: true,
      animation: { kind: 'cinematicReveal', start: 0.8, duration: 1.4, blur: 8, rise: 16, tracking: 6, easing: 'easeOutCubic' },
    },
    {
      type: 'text',
      id: 'names',
      content: '{groom} & {bride}',
      fontFamily: 'Great Vibes',
      sizeRatio: 0.128,
      weight: 400,
      align: 'center',
      x: 0.5,
      y: 0.32,
      maxWidthRatio: 0.90,
      fill: { from: 'primary', to: 'secondary' },
      shadow: { color: 'rgba(10, 4, 1, 0.95)', blur: 24 },
      glow: { color: 'rgba(255, 220, 120, 0.6)', blur: 26 },
      shimmer: true,
      animation: { kind: 'calligraphyWave', start: 1.8, duration: 1.8, spread: 0.9, rise: 22, blur: 6, easing: 'easeOutCubic' },
    },
    {
      type: 'ornament',
      id: 'divider',
      svgPath: ROYAL_DIVIDER_SVG,
      x: 0.5,
      y: 0.415,
      widthRatio: 0.44,
      strokeOrFill: 'stroke',
      color: 'secondary',
      animation: { kind: 'drawOn', start: 3.2, duration: 1.3, easing: 'easeOutCubic' },
    },
    {
      type: 'text',
      id: 'date',
      content: '{date}',
      fontFamily: 'Cinzel',
      sizeRatio: 0.044,
      weight: 600,
      align: 'center',
      x: 0.5,
      y: 0.475,
      letterSpacing: 4,
      fill: 'accent',
      shadow: { color: 'rgba(8, 4, 1, 0.9)', blur: 16 },
      glow: { color: 'rgba(255, 215, 106, 0.45)', blur: 16 },
      shimmer: true,
      animation: { kind: 'cinematicReveal', start: 4.0, duration: 1.2, blur: 6, rise: 16, tracking: 4, easing: 'easeOutCubic' },
    },
    {
      type: 'text',
      id: 'extra',
      content: '{extra}',
      fontFamily: 'Montserrat',
      sizeRatio: 0.024,
      weight: 500,
      align: 'center',
      x: 0.5,
      y: 0.54,
      maxWidthRatio: 0.84,
      letterSpacing: 3,
      fill: 'secondary',
      shadow: { color: 'rgba(8, 4, 1, 0.85)', blur: 12 },
      animation: { kind: 'fadeUp', start: 4.8, duration: 1.0, rise: 14, easing: 'easeOutCubic' },
    },
  ],
};
