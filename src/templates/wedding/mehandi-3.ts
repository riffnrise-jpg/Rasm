import type { Template } from '../types';

// Imperial Bordeaux Wine
const bordeauxWine = {
  primary: '#45101A', // Deep Bordeaux Burgundy
  secondary: '#661927', // Velvet Burgundy
  accent: '#892235', // Garnet Wine Accent
  background: '#FAF6EE',
};

// Royal Henna Burgundy
const hennaBurgundy = {
  primary: '#4D141E', // Henna Burgundy
  secondary: '#701D2D', // Imperial Maroon
  accent: '#96283D', // Ruby Burgundy
  background: '#FCF7F0',
};

// Burgundy & Saffron Amber
const saffronBurgundy = {
  primary: '#3E0E17', // Deep Wine
  secondary: '#5E1524', // Royal Burgundy
  accent: '#A86D22', // Saffron Amber Accent
  background: '#FAF5EC',
};

// Imperial Blooming Henna Lotus & Curling Floral Tendrils
export const HENNA_LOTUS_SVG =
  'M 200 20 C 190 30, 185 45, 200 56 C 215 45, 210 30, 200 20 Z ' +
  'M 194 30 C 178 32, 166 46, 178 54 C 188 48, 192 40, 194 30 ' +
  'M 206 30 C 222 32, 234 46, 222 54 C 212 48, 208 40, 206 30 ' +
  'M 172 48 C 146 48, 120 32, 94 36 C 68 40, 44 54, 18 42 ' +
  'M 124 38 C 114 26, 96 26, 86 38 ' +
  'M 62 46 C 50 36, 36 38, 28 48 ' +
  'M 228 48 C 254 48, 280 32, 306 36 C 332 40, 356 54, 382 42 ' +
  'M 276 38 C 286 26, 304 26, 314 38 ' +
  'M 338 46 C 350 36, 364 38, 372 48';

export const mehandiImperialLotusTemplate: Template = {
  slug: 'mehandi-imperial-lotus',
  name: 'Zeenat-e-Henna',
  category: 'Mehandi',
  price: 499,
  originalPrice: 999,
  videoSrc: '/templates/Mehandi/1000097029.mp4',
  width: 1080,
  height: 1920,
  fps: 30,
  posterTime: 5.5,
  duration: 10,
  fonts: [
    { family: 'Pinyon Script', weights: [400] },
    { family: 'Cinzel', weights: [400, 600, 700] },
    { family: 'Great Vibes', weights: [400, 600] },
    { family: 'Alex Brush', weights: [400] },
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
        { label: 'Classic Script (Pinyon Script)', value: 'pinyon-script' },
        { label: 'Royal Calligraphy (Great Vibes)', value: 'great-vibes' },
        { label: 'Imperial Brush (Alex Brush)', value: 'alex-brush' },
      ],
    },
    {
      key: 'theme',
      label: 'Color theme',
      type: 'select',
      default: 'burgundy',
      options: [
        { label: 'Imperial Bordeaux Wine', value: 'burgundy' },
        { label: 'Royal Henna Burgundy', value: 'henna' },
        { label: 'Burgundy & Saffron Amber', value: 'saffron' },
      ],
    },
  ],
  themes: [
    { id: 'burgundy', label: 'Imperial Bordeaux Wine', colors: bordeauxWine },
    { id: 'henna', label: 'Royal Henna Burgundy', colors: hennaBurgundy },
    { id: 'saffron', label: 'Burgundy & Saffron Amber', colors: saffronBurgundy },
  ],
  // Positioned lower to give generous breathing room below the 2-line "Mehandi Ceremony" flourish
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
      y: 0.280,
      maxWidthRatio: 0.90,
      fill: 'primary',
      shadow: { color: 'rgba(50, 10, 18, 0.42)', blur: 6, offsetY: 2 },
      shimmer: true,
      animation: { kind: 'goldShimmer', start: 1.2, duration: 1.8, easing: 'easeOutCubic' },
    },
    {
      type: 'ornament',
      id: 'divider',
      svgPath: HENNA_LOTUS_SVG,
      x: 0.5,
      y: 0.316,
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
      y: 0.356,
      letterSpacing: 3,
      fill: 'primary',
      shadow: { color: 'rgba(50, 10, 18, 0.40)', blur: 5, offsetY: 2 },
      shimmer: true,
      animation: { kind: 'letterStagger', start: 2.9, duration: 1.1, spread: 0.7, rise: 12, easing: 'easeOutCubic' },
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
      y: 0.382,
      maxWidthRatio: 0.86,
      letterSpacing: 3,
      fill: 'secondary',
      shadow: { color: 'rgba(50, 10, 18, 0.35)', blur: 4, offsetY: 1 },
      animation: { kind: 'cinematicReveal', start: 3.6, duration: 1.0, rise: 8, tracking: 3, easing: 'easeOutCubic' },
    },
  ],
};
