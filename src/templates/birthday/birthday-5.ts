import type { Template } from '../types';

// Crimson Poppy Blossom (echoes the red poppies & stays razor-sharp against bright steam & hills)
const crimsonPoppy = {
  primary: '#750D22', // Deep Crimson Poppy
  secondary: '#A61B38', // Blooming Scarlet Rose
  accent: '#4F0817', // Velvet Berry Shadow
  background: '#1E2D24',
};

// Floral Express Locomotive Emerald (matches the vintage green steam train & hills)
const locomotiveEmerald = {
  primary: '#0F3826', // Deep Vintage Locomotive Green
  secondary: '#1D593E', // Meadow Forest Jade
  accent: '#9E7322', // Brass Nameplate Gold
  background: '#11291D',
};

// Lavender Meadow Iris (matches the wild lavender blossoms)
const lavenderIris = {
  primary: '#3E1861', // Deep Royal Iris Violet
  secondary: '#622B94', // Meadow Lavender
  accent: '#9C254B', // Rosebud Accent
  background: '#1E142B',
};

export const floralExpressTemplate: Template = {
  slug: 'floral-express-bday',
  name: 'Floral Express Meadows',
  category: 'Birthday',
  price: 399,
  originalPrice: 799,
  videoSrc: '/templates/birthday/bday5.mp4',
  width: 1080,
  height: 1920,
  fps: 30,
  posterTime: 8.5,
  duration: 10,
  fonts: [
    { family: 'Fleur De Leah', weights: [400] },
    { family: 'Lavishly Yours', weights: [400] },
    { family: 'Great Vibes', weights: [400, 600] },
    { family: 'Pinyon Script', weights: [400] },
  ],
  fields: [
    { key: 'name', label: "Birthday person's name", type: 'text', default: 'Aarav', maxLength: 24 },
    {
      key: 'fontStyle',
      label: 'Floral Calligraphy Font',
      type: 'select',
      default: 'fleur-de-leah',
      options: [
        { label: 'Floral Vine Script (Fleur De Leah)', value: 'fleur-de-leah' },
        { label: 'Butterfly Swash (Lavishly Yours)', value: 'lavishly-yours' },
        { label: 'Royal Calligraphy (Great Vibes)', value: 'great-vibes' },
        { label: 'Classic Script (Pinyon Script)', value: 'pinyon-script' },
      ],
    },
    {
      key: 'theme',
      label: 'Blossom Theme',
      type: 'select',
      default: 'crimson-poppy',
      options: [
        { label: 'Crimson Poppy Blossom', value: 'crimson-poppy' },
        { label: 'Locomotive Emerald & Brass', value: 'emerald' },
        { label: 'Lavender Meadow Iris', value: 'lavender' },
      ],
    },
  ],
  themes: [
    { id: 'crimson-poppy', label: 'Crimson Poppy Blossom', colors: crimsonPoppy },
    { id: 'emerald', label: 'Locomotive Emerald & Brass', colors: locomotiveEmerald },
    { id: 'lavender', label: 'Lavender Meadow Iris', colors: lavenderIris },
  ],
  layers: [
    {
      type: 'text',
      id: 'name',
      content: '{name}',
      fontFamily: 'Fleur De Leah',
      sizeRatio: 0.122,
      weight: 400, // Slender botanical calligraphy strokes
      align: 'center',
      x: 0.69, // Centered along the diagonal white steam plume billowing from the train
      y: 0.315,
      rotation: -20, // Diagonal upward tilt matching the train's steam plume
      maxWidthRatio: 0.48,
      fill: 'primary',
      shadow: { color: 'rgba(255, 250, 242, 0.72)', blur: 8, offsetY: 0 },
      shimmer: true,
      animation: {
        kind: 'calligraphyWave',
        start: 7.0, // Appears from 0:07 and shines till 0:10
        duration: 1.3,
        spread: 0.55,
        rise: 18,
        easing: 'easeOutCubic',
      },
    },
  ],
};
