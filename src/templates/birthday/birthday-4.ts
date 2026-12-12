import type { Template } from '../types';

// Desert Carved Bronze & Golden Sand (rich contrast against cream-marble plaque)
const desertBronzeSand = {
  primary: '#5C370E', // Carved Desert Bronze
  secondary: '#8C571B', // Warm Golden Sandstone
  accent: '#B57B2A', // Sunlit Sand Gold
  background: '#221810',
};

// Burnished Obsidian Sand
const obsidianSand = {
  primary: '#2A221A', // Sculpted Basalt Stone
  secondary: '#524232', // Weathered Bronze Sand
  accent: '#96723B', // Desert Gold Dust
  background: '#161310',
};

// Royal Terracotta Sandstone
const terracottaSand = {
  primary: '#6B2A19', // Deep Desert Terracotta
  secondary: '#9A4328', // Sunbaked Clay
  accent: '#BF7C36', // Golden Ochre Sand
  background: '#26130E',
};

export const goldenSandTemplate: Template = {
  slug: 'golden-sand-bday',
  name: 'Desert Gold Monolith',
  category: 'Birthday',
  price: 399,
  originalPrice: 799,
  videoSrc: '/templates/birthday/bday4.mp4',
  width: 1080,
  height: 1920,
  fps: 30,
  posterTime: 9.0,
  duration: 10,
  fonts: [
    { family: 'Great Vibes', weights: [400, 600, 700] },
    { family: 'Tangerine', weights: [400, 700] },
    { family: 'Alex Brush', weights: [400, 600] },
    { family: 'Pinyon Script', weights: [400] },
  ],
  fields: [
    { key: 'name', label: "Birthday person's name", type: 'text', default: 'Aarav', maxLength: 24 },
    {
      key: 'fontStyle',
      label: 'Sculpted Sand Calligraphy',
      type: 'select',
      default: 'great-vibes',
      options: [
        { label: 'Sculpted Royal Script (Great Vibes)', value: 'great-vibes' },
        { label: 'Tall Desert Calligraphy (Tangerine)', value: 'tangerine' },
        { label: 'Sandstone Brush (Alex Brush)', value: 'alex-brush' },
        { label: 'Classic Script (Pinyon Script)', value: 'pinyon-script' },
      ],
    },
    {
      key: 'theme',
      label: 'Sand & Stone Theme',
      type: 'select',
      default: 'desert-bronze',
      options: [
        { label: 'Desert Carved Bronze', value: 'desert-bronze' },
        { label: 'Burnished Obsidian Sand', value: 'obsidian' },
        { label: 'Royal Terracotta Sandstone', value: 'terracotta' },
      ],
    },
  ],
  themes: [
    { id: 'desert-bronze', label: 'Desert Carved Bronze', colors: desertBronzeSand },
    { id: 'obsidian', label: 'Burnished Obsidian Sand', colors: obsidianSand },
    { id: 'terracotta', label: 'Royal Terracotta Sandstone', colors: terracottaSand },
  ],
  layers: [
    {
      type: 'text',
      id: 'name',
      content: '{name}',
      fontFamily: 'Great Vibes',
      sizeRatio: 0.165, // Larger, prominent display size inside the marble plaque
      weight: 400, // Pure calligraphic weight without heavy artificial stroke
      align: 'center',
      x: 0.50, // Centered horizontally inside the marble plaque
      y: 0.680, // Centered vertically inside the marble plaque (0.55..0.81)
      maxWidthRatio: 0.65, // Keeps name neatly inside the double gold plaque trim
      fill: 'primary',
      shadow: { color: 'rgba(35, 22, 8, 0.36)', blur: 3, offsetX: 2, offsetY: 3 },
      shimmer: true,
      sandy: true, // Applies golden sandstone grain texture & drifting golden sand motes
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
