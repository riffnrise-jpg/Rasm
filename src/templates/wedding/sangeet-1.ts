import type { Template } from '../types';

// Imperial 24K Gold (Gleams against midnight palace sky)
const imperialGoldTheme = {
  primary: '#FFFDF2', // Diamond White Gold
  secondary: '#F0C550', // 24K Royal Gold
  accent: '#FFE695', // Starlight Shimmer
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

// Celestial Starburst & Royal Crescent Flourish
export const CELESTIAL_STARBURST_SVG =
  'M 200 40 C 175 24, 145 20, 115 32 C 85 44, 60 55, 30 40 L 8 40 ' +
  'M 90 34 C 75 20, 58 20, 44 34 ' +
  'M 142 28 C 132 16, 116 16, 106 28 ' +
  'M 200 40 C 225 24, 255 20, 285 32 C 315 44, 340 55, 370 40 L 392 40 ' +
  'M 310 34 C 325 20, 342 20, 356 34 ' +
  'M 258 28 C 268 16, 284 16, 294 28 ' +
  'M 200 16 L 206 32 L 222 40 L 206 48 L 200 64 L 194 48 L 178 40 L 194 32 Z';

export const sangeetMidnightMoonTemplate: Template = {
  slug: 'sangeet-midnight-moon',
  name: 'Noor-e-Sangeet',
  category: 'Sangeet',
  price: 499,
  originalPrice: 999,
  videoSrc: '/templates/Sangeet/video1.mp4',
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
    { key: 'venue', label: 'Venue / Location', type: 'text', default: 'The Leela Palace, Udaipur', maxLength: 60 },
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
  // Positioned in the clear starry sky below pre-written "Sangeet Ceremony" and above the palace roof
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
      shadow: { color: 'rgba(8, 4, 1, 0.94)', blur: 8, offsetY: 2 },
      shimmer: true,
      animation: { kind: 'calligraphyWave', start: 1.2, duration: 1.8, spread: 0.8, rise: 20, easing: 'easeOutCubic' },
    },
    {
      type: 'ornament',
      id: 'divider',
      svgPath: CELESTIAL_STARBURST_SVG,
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
      weight: 600,
      align: 'center',
      x: 0.5,
      y: 0.354,
      letterSpacing: 3,
      fill: 'accent',
      shadow: { color: 'rgba(8, 4, 1, 0.90)', blur: 7, offsetY: 2 },
      shimmer: true,
      animation: { kind: 'cinematicReveal', start: 2.9, duration: 1.1, rise: 10, tracking: 4, easing: 'easeOutCubic' },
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
      y: 0.380,
      maxWidthRatio: 0.86,
      letterSpacing: 3,
      fill: 'secondary',
      shadow: { color: 'rgba(8, 4, 1, 0.88)', blur: 6, offsetY: 2 },
      animation: { kind: 'fadeUp', start: 3.6, duration: 0.9, rise: 8, easing: 'easeOutCubic' },
    },
  ],
};

