import type { Template } from '../types';

// Woven Zari Silk Gold (rich Banarasi gold thread with crisp dark maroon-black outline)
const zariSilkGold = {
  primary: '#F5D061', // Lustrous Woven Zari Gold
  secondary: '#B37E18', // Burnished Antique Gold Thread
  accent: '#FFF0AD', // Sunlit Silk Highlight
  background: '#2E0912',
};

// Crimson Brocade & Silk Gold
const crimsonBrocade = {
  primary: '#E8B84B', // Imperial Zari Gold
  secondary: '#965F10', // Deep Brocade Brass
  accent: '#FBE393', // Luminous Silk Thread
  background: '#3B0A15',
};

// Rose Silk Zari
const roseSilkZari = {
  primary: '#F2B8A2', // Woven Rose Gold Silk
  secondary: '#A65D4C', // Antique Rose Thread
  accent: '#FFE3D8', // Champagne Rose Sheen
  background: '#38111A',
};

export const silkLoomTemplate: Template = {
  slug: 'royal-silk-loom-bday',
  name: 'Royal Banarasi Silk Loom',
  category: 'Birthday',
  price: 449,
  originalPrice: 899,
  videoSrc: '/templates/birthday/bday6.mp4',
  width: 1080,
  height: 1920,
  fps: 30,
  posterTime: 11.2,
  duration: 13,
  fonts: [
    { family: 'Great Vibes', weights: [400, 600] },
    { family: 'Lavishly Yours', weights: [400] },
    { family: 'Alex Brush', weights: [400, 600] },
    { family: 'Pinyon Script', weights: [400] },
    { family: 'Fleur De Leah', weights: [400] },
  ],
  fields: [
    { key: 'name', label: "Birthday person's name", type: 'text', default: 'Aarav', maxLength: 24 },
    {
      key: 'fontStyle',
      label: 'Silk Zari Calligraphy',
      type: 'select',
      default: 'great-vibes',
      options: [
        { label: 'Flowing Silk Script (Great Vibes)', value: 'great-vibes' },
        { label: 'Royal Whimsical Silk (Lavishly Yours)', value: 'lavishly-yours' },
        { label: 'Zari Brush (Alex Brush)', value: 'alex-brush' },
        { label: 'Classic Script (Pinyon Script)', value: 'pinyon-script' },
        { label: 'Floral Swash (Fleur De Leah)', value: 'fleur-de-leah' },
      ],
    },
    {
      key: 'theme',
      label: 'Silk Gold Theme',
      type: 'select',
      default: 'zari-gold',
      options: [
        { label: 'Woven Zari Silk Gold', value: 'zari-gold' },
        { label: 'Imperial Brocade Brass', value: 'crimson' },
        { label: 'Rose Silk Zari', value: 'rose' },
      ],
    },
  ],
  themes: [
    { id: 'zari-gold', label: 'Woven Zari Silk Gold', colors: zariSilkGold },
    { id: 'crimson', label: 'Imperial Brocade Brass', colors: crimsonBrocade },
    { id: 'rose', label: 'Rose Silk Zari', colors: roseSilkZari },
  ],
  layers: [
    {
      type: 'text',
      id: 'name',
      content: '{name}',
      fontFamily: 'Great Vibes',
      sizeRatio: 0.145,
      weight: 400,
      align: 'center',
      x: 0.52, // Centered horizontally inside the cream silk banner
      y: 0.710, // Centered vertically inside the cream silk banner (0.633..0.787)
      maxWidthRatio: 0.54, // Stays neatly inside the maroon & gold corner carvings
      fill: 'primary',
      outline: { color: '#22060B', width: 5.5 }, // Crisp dark velvet outline so silk gold pops on white
      shadow: { color: 'rgba(18, 5, 8, 0.45)', blur: 5, offsetX: 2, offsetY: 4 },
      shimmer: true,
      silk: true, // Subtle woven golden Banarasi zari weave texture
      animation: {
        kind: 'calligraphyWave',
        start: 9.0, // Appears from 0:09 and shines through 0:13
        duration: 1.5,
        spread: 0.75,
        rise: 18,
        easing: 'easeOutCubic',
      },
    },
  ],
};
