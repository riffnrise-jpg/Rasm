import type { Template } from '../types';

// Imperial 24K Gold
const imperialGoldTheme = {
  primary: '#FFFDF2', // Diamond White Gold
  secondary: '#F0C550', // 24K Royal Gold
  accent: '#FFE695', // Golden Gleam
  background: '#120F1F',
};

// Radiant Rose Gold
const roseGoldTheme = {
  primary: '#FFF4EF', // Blush Ivory
  secondary: '#ECA090', // Radiant Rose Gold
  accent: '#FFD4C8', // Champagne Rose
  background: '#22121A',
};

// Royal Amber Gold
const amberGoldTheme = {
  primary: '#FFFFF5', // Pearl Gold
  secondary: '#E5A83B', // Warm Amber Gold
  accent: '#FFD87A', // Golden Glow
  background: '#1C1408',
};

// Courtyard Lantern Arch & Festoon Flourish
export const COURTYARD_FESTOON_SVG =
  'M 200 20 C 190 30, 185 45, 200 56 C 215 45, 210 30, 200 20 Z ' +
  'M 194 30 C 178 32, 166 46, 178 54 C 188 48, 192 40, 194 30 ' +
  'M 206 30 C 222 32, 234 46, 222 54 C 212 48, 208 40, 206 30 ' +
  'M 172 48 C 146 48, 120 32, 94 36 C 68 40, 44 54, 18 42 ' +
  'M 124 38 C 114 26, 96 26, 86 38 ' +
  'M 62 46 C 50 36, 36 38, 28 48 ' +
  'M 228 48 C 254 48, 280 32, 306 36 C 332 40, 356 54, 382 42 ' +
  'M 276 38 C 286 26, 304 26, 314 38 ' +
  'M 338 46 C 350 36, 364 38, 372 48';

export const sangeetCourtyardFestoonTemplate: Template = {
  slug: 'sangeet-courtyard-festoon',
  name: 'Mehfil-e-Sangeet',
  category: 'Sangeet',
  price: 499,
  originalPrice: 999,
  videoSrc: '/templates/Sangeet/video3.mp4',
  width: 1080,
  height: 1920,
  fps: 30,
  posterTime: 5.5,
  duration: 10,
  fonts: [
    { family: 'Pinyon Script', weights: [400] },
    { family: 'Cinzel', weights: [400, 500, 600, 700] },
    { family: 'Great Vibes', weights: [400, 600] },
    { family: 'Alex Brush', weights: [400] },
    { family: 'Montserrat', weights: [400, 500, 600] },
  ],
  fields: [
    { key: 'bride', label: "Bride's name", type: 'text', default: 'Ananya', maxLength: 24 },
    { key: 'groom', label: "Groom's name", type: 'text', default: 'Rahul', maxLength: 24 },
    { key: 'date', label: 'Ceremony date', type: 'date', default: '2026-12-15' },
    { key: 'venue', label: 'Venue / Location', type: 'text', default: 'Taj Lake Palace, Udaipur', maxLength: 60 },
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
      default: 'gold',
      options: [
        { label: 'Imperial 24K Gold', value: 'gold' },
        { label: 'Radiant Rose Gold', value: 'rose' },
        { label: 'Royal Amber Gold', value: 'amber' },
      ],
    },
  ],
  themes: [
    { id: 'gold', label: 'Imperial 24K Gold', colors: imperialGoldTheme },
    { id: 'rose', label: 'Radiant Rose Gold', colors: roseGoldTheme },
    { id: 'amber', label: 'Royal Amber Gold', colors: amberGoldTheme },
  ],
  // Positioned in the upper night sky between lanterns and string fairy lights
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
      y: 0.288,
      maxWidthRatio: 0.90,
      fill: 'primary',
      shadow: { color: 'rgba(8, 4, 1, 0.94)', blur: 8, offsetY: 2 },
      shimmer: true,
      animation: { kind: 'goldShimmer', start: 1.2, duration: 1.8, easing: 'easeOutCubic' },
    },
    {
      type: 'ornament',
      id: 'divider',
      svgPath: COURTYARD_FESTOON_SVG,
      x: 0.5,
      y: 0.324,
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
      weight: 600,
      align: 'center',
      x: 0.5,
      y: 0.362,
      letterSpacing: 3,
      fill: 'accent',
      shadow: { color: 'rgba(8, 4, 1, 0.90)', blur: 7, offsetY: 2 },
      shimmer: true,
      animation: { kind: 'letterStagger', start: 2.9, duration: 1.1, spread: 0.7, rise: 12, easing: 'easeOutCubic' },
    },
    {
      type: 'text',
      id: 'venue',
      content: '{venue}',
      fontFamily: 'Montserrat',
      sizeRatio: 0.021,
      weight: 500,
      align: 'center',
      x: 0.5,
      y: 0.388,
      maxWidthRatio: 0.86,
      letterSpacing: 3,
      fill: 'secondary',
      shadow: { color: 'rgba(8, 4, 1, 0.88)', blur: 6, offsetY: 2 },
      animation: { kind: 'cinematicReveal', start: 3.6, duration: 1.0, rise: 8, tracking: 3, easing: 'easeOutCubic' },
    },
  ],
};

