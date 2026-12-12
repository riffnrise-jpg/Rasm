import type { Template } from '../types';

// Royal Velvet Burgundy (Deep, rich contrast on cream background)
const velvetBurgundy = {
  primary: '#4E121D', // Deep Royal Velvet Burgundy
  secondary: '#721B2B', // Imperial Wine
  accent: '#93263B', // Rich Ruby Burgundy
  background: '#FBF8F2',
};

// Henna Maroon & Antique Gold Trim
const hennaMaroon = {
  primary: '#481419', // Deep Henna Maroon
  secondary: '#6E1E28', // Crimson Wine
  accent: '#B37B24', // Antique Gold Accent
  background: '#FAF5EB',
};

// Imperial Plum Wine
const plumWine = {
  primary: '#3D0F18', // Darkest Plum Burgundy
  secondary: '#5D1726', // Royal Wine
  accent: '#832236', // Rosewood Burgundy
  background: '#F7F2EC',
};

// Regal Henna Paisley & Leafy Vine Flourish with center diamond jewel
export const HENNA_PAISLEY_SVG =
  'M 200 40 C 182 22, 154 18, 128 28 C 102 38, 80 50, 52 38 C 36 30, 22 36, 12 40 ' +
  'M 132 27 C 122 14, 102 12, 88 24 C 74 36, 82 50, 96 46 ' +
  'M 166 32 C 158 18, 142 16, 134 26 ' +
  'M 68 42 C 58 52, 42 50, 36 38 ' +
  'M 200 40 C 218 22, 246 18, 272 28 C 298 38, 320 50, 348 38 C 364 30, 378 36, 388 40 ' +
  'M 268 27 C 278 14, 298 12, 312 24 C 326 36, 318 50, 304 46 ' +
  'M 234 32 C 242 18, 258 16, 266 26 ' +
  'M 332 42 C 342 52, 358 50, 364 38 ' +
  'M 200 18 L 207 33 L 222 40 L 207 47 L 200 62 L 193 47 L 178 40 L 193 33 Z';

export const mehandiRoyalBloomTemplate: Template = {
  slug: 'mehandi-royal-bloom',
  name: 'Noor-e-Mehandi',
  category: 'Mehandi',
  price: 449,
  originalPrice: 899,
  videoSrc: '/templates/Mehandi/1000097027.mp4',
  width: 1080,
  height: 1920,
  fps: 30,
  posterTime: 5.5,
  duration: 10,
  fonts: [
    { family: 'Great Vibes', weights: [400, 600, 700] },
    { family: 'Cinzel', weights: [400, 600, 700] },
    { family: 'Alex Brush', weights: [400, 600] },
    { family: 'Pinyon Script', weights: [400] },
    { family: 'Montserrat', weights: [400, 500, 600, 700] },
  ],
  fields: [
    { key: 'bride', label: "Bride's name", type: 'text', default: 'Ananya', maxLength: 24 },
    { key: 'groom', label: "Groom's name", type: 'text', default: 'Rahul', maxLength: 24 },
    { key: 'date', label: 'Ceremony date', type: 'date', default: '2026-11-26' },
    { key: 'venue', label: 'Venue / Location', type: 'text', default: 'Country Inn, Udaipur', maxLength: 60 },
    {
      key: 'fontStyle',
      label: 'Calligraphy font style',
      type: 'select',
      default: 'pinyon-script',
      options: [
        { label: 'Royal French Script (Pinyon Script)', value: 'pinyon-script' },
        { label: 'Imperial Brush (Alex Brush)', value: 'alex-brush' },
        { label: 'Royal Calligraphy (Great Vibes)', value: 'great-vibes' },
      ],
    },
    {
      key: 'theme',
      label: 'Color theme',
      type: 'select',
      default: 'burgundy',
      options: [
        { label: 'Royal Velvet Burgundy', value: 'burgundy' },
        { label: 'Henna Maroon & Gold', value: 'maroon' },
        { label: 'Imperial Plum Wine', value: 'plum' },
      ],
    },
  ],
  themes: [
    { id: 'burgundy', label: 'Royal Velvet Burgundy', colors: velvetBurgundy },
    { id: 'maroon', label: 'Henna Maroon & Gold', colors: hennaMaroon },
    { id: 'plum', label: 'Imperial Plum Wine', colors: plumWine },
  ],
  // Positioned strictly in the 20%-32% range, directly below the baked-in "Mehandi Ceremony"
  layers: [
    {
      type: 'text',
      id: 'names',
      content: '{bride} & {groom}',
      fontFamily: 'Pinyon Script',
      sizeRatio: 0.104,
      weight: 400,
      align: 'center',
      x: 0.5,
      y: 0.222,
      maxWidthRatio: 0.90,
      fill: 'primary',
      shadow: { color: 'rgba(50, 10, 18, 0.42)', blur: 6, offsetY: 2 },
      shimmer: true,
      animation: { kind: 'calligraphyWave', start: 1.2, duration: 1.8, spread: 0.8, rise: 20, easing: 'easeOutCubic' },
    },
    {
      type: 'ornament',
      id: 'divider',
      svgPath: HENNA_PAISLEY_SVG,
      x: 0.5,
      y: 0.258,
      widthRatio: 0.38,
      strokeOrFill: 'stroke',
      color: 'secondary',
      animation: { kind: 'drawOn', start: 2.2, duration: 1.2, easing: 'easeOutCubic' },
    },
    {
      type: 'text',
      id: 'date',
      content: '{dateTime}',
      fontFamily: 'Cinzel',
      sizeRatio: 0.027,
      weight: 700,
      align: 'center',
      x: 0.5,
      y: 0.298,
      letterSpacing: 3,
      fill: 'primary',
      shadow: { color: 'rgba(50, 10, 18, 0.40)', blur: 5, offsetY: 2 },
      shimmer: true,
      animation: { kind: 'cinematicReveal', start: 2.9, duration: 1.1, rise: 10, tracking: 4, easing: 'easeOutCubic' },
    },
    {
      type: 'text',
      id: 'venue',
      content: '{venue}',
      fontFamily: 'Montserrat',
      sizeRatio: 0.021,
      weight: 600,
      align: 'center',
      x: 0.5,
      y: 0.324,
      maxWidthRatio: 0.86,
      letterSpacing: 3,
      fill: 'secondary',
      shadow: { color: 'rgba(50, 10, 18, 0.35)', blur: 4, offsetY: 1 },
      animation: { kind: 'fadeUp', start: 3.6, duration: 0.9, rise: 8, easing: 'easeOutCubic' },
    },
  ],
};
