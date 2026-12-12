import type { Template } from '../types';

// Enchanted Forest Emerald (rich jewel contrast against cream banner)
const forestEmerald = {
  primary: '#0B3527', // Deep Enchanted Forest Emerald
  secondary: '#155440', // Botanical Jade
  accent: '#8B6616', // Sunlit Floral Gold
  background: '#0F2E22',
};

// Mystic Blossom Violet
const mysticViolet = {
  primary: '#351654', // Deep Blossom Plum-Violet
  secondary: '#522580', // Mystic Lavender Berry
  accent: '#8C6218', // Warm Honey Gold
  background: '#251238',
};

// Butterfly Sapphire Teal
const butterflyTeal = {
  primary: '#0B3342', // Deep Peacock Teal
  secondary: '#145266', // Enchanted Wing Teal
  accent: '#855E14', // Antique Gold
  background: '#0D2936',
};

export const enchantedButterflyTemplate: Template = {
  slug: 'enchanted-butterfly-bday',
  name: 'Enchanted Butterfly Garden',
  category: 'Birthday',
  price: 399,
  originalPrice: 799,
  videoSrc: '/templates/birthday/bday2.mp4',
  width: 1080,
  height: 1920,
  fps: 30,
  posterTime: 9.0,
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
      label: 'Floral & Calligraphy Font',
      type: 'select',
      default: 'fleur-de-leah',
      options: [
        { label: 'Floral Swash (Fleur De Leah)', value: 'fleur-de-leah' },
        { label: 'Butterfly Script (Lavishly Yours)', value: 'lavishly-yours' },
        { label: 'Royal Calligraphy (Great Vibes)', value: 'great-vibes' },
        { label: 'Classic Script (Pinyon Script)', value: 'pinyon-script' },
      ],
    },
    {
      key: 'theme',
      label: 'Color theme',
      type: 'select',
      default: 'emerald',
      options: [
        { label: 'Enchanted Forest Emerald', value: 'emerald' },
        { label: 'Mystic Blossom Violet', value: 'violet' },
        { label: 'Butterfly Peacock Teal', value: 'teal' },
      ],
    },
  ],
  themes: [
    { id: 'emerald', label: 'Enchanted Forest Emerald', colors: forestEmerald },
    { id: 'violet', label: 'Mystic Blossom Violet', colors: mysticViolet },
    { id: 'teal', label: 'Butterfly Peacock Teal', colors: butterflyTeal },
  ],
  layers: [
    {
      type: 'text',
      id: 'name',
      content: '{name}',
      fontFamily: 'Fleur De Leah',
      sizeRatio: 0.122,
      weight: 400,
      align: 'center',
      x: 0.51, // Centered horizontally inside the ornate cream banner
      y: 0.655, // Centered vertically inside the ornate cream banner
      maxWidthRatio: 0.55, // Fits comfortably inside the banner's golden corner flourishes
      fill: 'primary',
      shadow: { color: 'rgba(12, 36, 26, 0.28)', blur: 5, offsetY: 2 },
      shimmer: true,
      animation: {
        kind: 'calligraphyWave',
        start: 8.0, // Appears from 0:08 and stays illuminated till 0:10
        duration: 1.2,
        spread: 0.55,
        rise: 18,
        easing: 'easeOutCubic',
      },
    },
  ],
};
