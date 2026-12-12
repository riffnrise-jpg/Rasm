import type { Template } from '../types';

// Sparkler Fire Gold (incandescent white-gold core + fiery firework amber)
const sparklerGold = {
  primary: '#FFFCEB', // White-Hot Sparkler Core
  secondary: '#FF9E1B', // Firecracker Amber Gold
  accent: '#FFD966', // Radiant Sparkler Gold
  background: '#3B0B17',
};

// Diamond Starlight Gold
const diamondStarlight = {
  primary: '#FFFFFF', // Pure Starlight White
  secondary: '#E5B83B', // 24K Royal Gold
  accent: '#FFF0B8', // Champagne Sparkle
  background: '#2C0A14',
};

// Rose Sparkler Flare
const roseSparkler = {
  primary: '#FFF5F2', // Pearl Rose Core
  secondary: '#F08E78', // Warm Rose Flare
  accent: '#FFD0C2', // Sparkling Champagne Rose
  background: '#3B0E1D',
};

export const sparklerNightTemplate: Template = {
  slug: 'sparkler-night-bday',
  name: 'Sparkler Night Celebration',
  category: 'Birthday',
  price: 399,
  originalPrice: 799,
  videoSrc: '/templates/birthday/bday3.mp4',
  width: 1080,
  height: 1920,
  fps: 30,
  posterTime: 9.0,
  duration: 10,
  fonts: [
    { family: 'Alex Brush', weights: [400, 600] },
    { family: 'Great Vibes', weights: [400, 600] },
    { family: 'Pinyon Script', weights: [400] },
    { family: 'Fleur De Leah', weights: [400] },
    { family: 'Lavishly Yours', weights: [400] },
  ],
  fields: [
    { key: 'name', label: "Birthday person's name", type: 'text', default: 'Aarav', maxLength: 24 },
    {
      key: 'fontStyle',
      label: 'Sparkling Calligraphy Font',
      type: 'select',
      default: 'alex-brush',
      options: [
        { label: 'Sparkler Brush (Alex Brush)', value: 'alex-brush' },
        { label: 'Royal Calligraphy (Great Vibes)', value: 'great-vibes' },
        { label: 'Classic Script (Pinyon Script)', value: 'pinyon-script' },
        { label: 'Floral Swash (Fleur De Leah)', value: 'fleur-de-leah' },
        { label: 'Butterfly Script (Lavishly Yours)', value: 'lavishly-yours' },
      ],
    },
    {
      key: 'theme',
      label: 'Sparkle Theme',
      type: 'select',
      default: 'sparkler-gold',
      options: [
        { label: 'Sparkler Fire Gold', value: 'sparkler-gold' },
        { label: 'Diamond Starlight', value: 'diamond' },
        { label: 'Rose Sparkler Flare', value: 'rose' },
      ],
    },
  ],
  themes: [
    { id: 'sparkler-gold', label: 'Sparkler Fire Gold', colors: sparklerGold },
    { id: 'diamond', label: 'Diamond Starlight', colors: diamondStarlight },
    { id: 'rose', label: 'Rose Sparkler Flare', colors: roseSparkler },
  ],
  layers: [
    {
      type: 'text',
      id: 'name',
      content: '{name}',
      fontFamily: 'Alex Brush',
      sizeRatio: 0.132,
      weight: 400,
      align: 'center',
      x: 0.505, // Centered horizontally inside the ornate maroon banner
      y: 0.729, // Centered vertically inside the ornate maroon banner (0.589..0.870)
      maxWidthRatio: 0.62, // Keeps name neatly inside the banner's gold flourishes
      fill: 'primary',
      glow: { color: 'rgba(255, 180, 45, 0.95)', blur: 15 },
      shimmer: true,
      sparkle: true, // Adds fiery golden sparkler aura & twinkling 4-point firework embers
      animation: {
        kind: 'calligraphyWave',
        start: 8.0, // Appears from 0:08 and shines till 0:10
        duration: 1.2,
        spread: 0.55,
        rise: 18,
        easing: 'easeOutCubic',
      },
    },
  ],
};
