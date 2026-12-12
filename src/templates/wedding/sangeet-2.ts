import type { Template } from '../types';

// Imperial 24K Gold
const imperialGoldTheme = {
  primary: '#FFFDF2', // Diamond White Gold
  secondary: '#F0C550', // 24K Royal Gold
  accent: '#FFE695', // Golden Gleam
  background: '#1A1408',
};

// Royal Amber Bronze
const amberBronzeTheme = {
  primary: '#FFFFF5', // Pearl Gold
  secondary: '#E5A83B', // Warm Amber Gold
  accent: '#FFD87A', // Golden Glow
  background: '#24180A',
};

// Rose Champagne
const roseChampagneTheme = {
  primary: '#FFF4EF', // Blush Cream
  secondary: '#ECA090', // Radiant Rose Gold
  accent: '#FFD4C8', // Champagne Rose
  background: '#2A141E',
};

// Grand Darbar Palace Arch & Royal Filigree
export const DARBAR_ARCH_SVG =
  'M 200 18 C 188 26, 172 32, 154 30 C 132 28, 114 38, 92 40 C 66 42, 40 32, 16 40 ' +
  'M 154 30 C 144 42, 126 44, 110 38 ' +
  'M 178 24 C 168 14, 150 14, 138 24 ' +
  'M 84 40 C 72 48, 54 46, 42 36 ' +
  'M 200 18 C 212 26, 228 32, 246 30 C 268 28, 286 38, 308 40 C 334 42, 360 32, 384 40 ' +
  'M 246 30 C 256 42, 274 44, 290 38 ' +
  'M 222 24 C 232 14, 250 14, 262 24 ' +
  'M 316 40 C 328 48, 346 46, 358 36 ' +
  'M 200 14 L 206 30 L 220 38 L 206 46 L 200 62 L 194 46 L 180 38 L 194 30 Z';

export const sangeetDarbarHallTemplate: Template = {
  slug: 'sangeet-darbar-hall',
  name: 'Jalsa-e-Sangeet',
  category: 'Sangeet',
  price: 499,
  originalPrice: 999,
  videoSrc: '/templates/Sangeet/video2.mp4',
  width: 1080,
  height: 1920,
  fps: 30,
  posterTime: 5.5,
  duration: 10,
  fonts: [
    { family: 'Pinyon Script', weights: [400] },
    { family: 'Cinzel', weights: [400, 500, 600, 700] },
    { family: 'Cormorant Garamond', weights: [400, 600] },
    { family: 'Alex Brush', weights: [400] },
    { family: 'Montserrat', weights: [400, 500, 600] },
  ],
  fields: [
    { key: 'bride', label: "Bride's name", type: 'text', default: 'Ananya', maxLength: 24 },
    { key: 'groom', label: "Groom's name", type: 'text', default: 'Rahul', maxLength: 24 },
    { key: 'date', label: 'Ceremony date', type: 'date', default: '2026-12-15' },
    { key: 'venue', label: 'Venue / Location', type: 'text', default: 'The Grand Hyatt, Mumbai', maxLength: 60 },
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
        { label: 'Royal Amber Bronze', value: 'amber' },
        { label: 'Rose Champagne', value: 'rose' },
      ],
    },
  ],
  themes: [
    { id: 'gold', label: 'Imperial 24K Gold', colors: imperialGoldTheme },
    { id: 'amber', label: 'Royal Amber Bronze', colors: amberBronzeTheme },
    { id: 'rose', label: 'Rose Champagne', colors: roseChampagneTheme },
  ],
  // Positioned in the upper hall archway below pre-written "Sangeet Ceremony" and above the balcony railing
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
      y: 0.292,
      maxWidthRatio: 0.90,
      fill: 'primary',
      shadow: { color: 'rgba(8, 4, 1, 0.94)', blur: 8, offsetY: 2 },
      shimmer: true,
      animation: { kind: 'letterStagger', start: 1.2, duration: 1.8, spread: 0.85, rise: 22, easing: 'easeOutCubic' },
    },
    {
      type: 'ornament',
      id: 'divider',
      svgPath: DARBAR_ARCH_SVG,
      x: 0.5,
      y: 0.328,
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
      y: 0.366,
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
      y: 0.392,
      maxWidthRatio: 0.86,
      letterSpacing: 3,
      fill: 'secondary',
      shadow: { color: 'rgba(8, 4, 1, 0.88)', blur: 6, offsetY: 2 },
      animation: { kind: 'fadeUp', start: 3.6, duration: 0.9, rise: 8, easing: 'easeOutCubic' },
    },
  ],
};

