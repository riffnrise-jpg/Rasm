import type { Template } from '../types';

// Deep Henna Burgundy
const hennaBurgundy = {
  primary: '#4A131C', // Deep Henna Burgundy
  secondary: '#6B1C2A', // Royal Maroon
  accent: '#8C2438', // Rich Henna Wine
  background: '#FAF6F0',
};

// Burgundy & Rosewood
const rosewoodBurgundy = {
  primary: '#421019', // Imperial Burgundy
  secondary: '#631825', // Rosewood Wine
  accent: '#A63248', // Vibrant Wine Accent
  background: '#FCF8F2',
};

// Royal Crimson Burgundy
const crimsonBurgundy = {
  primary: '#501520', // Dark Crimson
  secondary: '#731E2E', // Royal Burgundy
  accent: '#9A293E', // Radiant Ruby
  background: '#FDF9F4',
};

// Royal Rajasthani Jharokha Palace Arch & Scalloped Crest Filigree
export const JHAROKHA_ARCH_SVG =
  'M 200 16 C 188 26, 172 32, 154 30 C 132 28, 114 38, 92 40 C 66 42, 40 32, 16 40 ' +
  'M 154 30 C 144 42, 126 44, 110 38 ' +
  'M 178 24 C 168 14, 150 14, 138 24 ' +
  'M 84 40 C 72 48, 54 46, 42 36 ' +
  'M 200 16 C 212 26, 228 32, 246 30 C 268 28, 286 38, 308 40 C 334 42, 360 32, 384 40 ' +
  'M 246 30 C 256 42, 274 44, 290 38 ' +
  'M 222 24 C 232 14, 250 14, 262 24 ' +
  'M 316 40 C 328 48, 346 46, 358 36 ' +
  'M 200 14 C 194 24, 184 32, 170 36 C 184 40, 194 48, 200 58 C 206 48, 216 40, 230 36 C 216 32, 206 24, 200 14 Z';

export const mehandiJharokhaArchTemplate: Template = {
  slug: 'mehandi-jharokha-arch',
  name: 'Jharokha Mehandi',
  category: 'Mehandi',
  price: 499,
  originalPrice: 999,
  videoSrc: '/templates/Mehandi/1000097028.mp4',
  width: 1080,
  height: 1920,
  fps: 30,
  posterTime: 5.5,
  duration: 10,
  fonts: [
    { family: 'Alex Brush', weights: [400, 600, 700] },
    { family: 'Cinzel', weights: [400, 600, 700] },
    { family: 'Cormorant Garamond', weights: [400, 600, 700] },
    { family: 'Great Vibes', weights: [400, 600] },
    { family: 'Pinyon Script', weights: [400] },
    { family: 'Montserrat', weights: [400, 500, 600] },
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
        { label: 'Deep Henna Burgundy', value: 'burgundy' },
        { label: 'Burgundy & Rosewood', value: 'rosewood' },
        { label: 'Royal Crimson Burgundy', value: 'crimson' },
      ],
    },
  ],
  themes: [
    { id: 'burgundy', label: 'Deep Henna Burgundy', colors: hennaBurgundy },
    { id: 'rosewood', label: 'Burgundy & Rosewood', colors: rosewoodBurgundy },
    { id: 'crimson', label: 'Royal Crimson Burgundy', colors: crimsonBurgundy },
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
      animation: { kind: 'letterStagger', start: 1.2, duration: 1.8, spread: 0.85, rise: 22, easing: 'easeOutCubic' },
    },
    {
      type: 'ornament',
      id: 'divider',
      svgPath: JHAROKHA_ARCH_SVG,
      x: 0.5,
      y: 0.258,
      widthRatio: 0.40,
      strokeOrFill: 'stroke',
      color: 'secondary',
      animation: { kind: 'drawOn', start: 2.2, duration: 1.2, easing: 'easeOutCubic' },
    },
    {
      type: 'text',
      id: 'date',
      content: '{dateTime}',
      fontFamily: 'Cormorant Garamond',
      sizeRatio: 0.032,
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
      fontFamily: 'Cinzel',
      sizeRatio: 0.021,
      weight: 700,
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
