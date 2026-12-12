import type { Template } from '../types';

const gold = {
  primary: '#FFFFF2', // Diamond White Gold
  secondary: '#E5B83B', // Imperial 24K Gold
  accent: '#FFE695', // Golden Gleam
  background: '#1a1308',
};

const rose = {
  primary: '#FFF3EE', // Blush Ivory
  secondary: '#ECA090', // Radiant Rose Gold
  accent: '#FFD4C8', // Champagne Rose
  background: '#5a1c22',
};

const teal = {
  primary: '#FFF9E8', // Light Ivory Gold
  secondary: '#F0C562', // 24K Royal Gold
  accent: '#FFE29A', // Shimmer Gold
  background: '#144c54',
};

export const royalBirthdayTemplate: Template = {
  slug: 'royal-birthday-scroll',
  name: 'Royal Birthday Scroll',
  category: 'Birthday',
  price: 399,
  originalPrice: 799,
  videoSrc: '/templates/birthday/video.mp4',
  width: 1080,
  height: 1920,
  fps: 30,
  posterTime: 8.8,
  duration: 10,
  fonts: [
    { family: 'Great Vibes', weights: [400, 600, 700] },
    { family: 'Alex Brush', weights: [400, 600, 700] },
    { family: 'Cinzel', weights: [400, 600, 700] },
    { family: 'Cinzel Decorative', weights: [400, 700] },
    { family: 'Pinyon Script', weights: [400] },
    { family: 'Montserrat', weights: [400, 500, 600, 700] },
  ],
  fields: [
    { key: 'name', label: "Birthday person's name", type: 'text', default: 'Aarav', maxLength: 24 },
    {
      key: 'fontStyle',
      label: 'Calligraphy font style',
      type: 'select',
      default: 'great-vibes',
      options: [
        { label: 'Royal Calligraphy (Great Vibes)', value: 'great-vibes' },
        { label: 'Imperial Brush (Alex Brush)', value: 'alex-brush' },
        { label: 'Classic Script (Pinyon Script)', value: 'pinyon-script' },
      ],
    },
    {
      key: 'theme',
      label: 'Color theme',
      type: 'select',
      default: 'gold',
      options: [
        { label: 'Imperial 24K Gold', value: 'gold' },
        { label: 'Rose Gold', value: 'rose' },
        { label: 'Royal Champagne', value: 'teal' },
      ],
    },
  ],
  themes: [
    { id: 'gold', label: 'Imperial 24K Gold', colors: gold },
    { id: 'rose', label: 'Rose Gold', colors: rose },
    { id: 'teal', label: 'Royal Champagne', colors: teal },
  ],
  layers: [
    {
      type: 'text',
      id: 'name',
      content: '{name}',
      fontFamily: 'Great Vibes',
      sizeRatio: 0.138, // Substantially larger font size for royal prominence
      weight: 700, // Heavy bold calligraphy weight
      align: 'center',
      x: 0.5,
      y: 0.63, // Positioned slightly up right on the decoration below Happy Birthday
      maxWidthRatio: 0.82, // Generous width so large text does not scale down prematurely
      fill: { from: 'primary', to: 'secondary' },
      shadow: { color: 'rgba(10, 4, 1, 0.95)', blur: 24 },
      glow: { color: 'rgba(255, 220, 120, 0.65)', blur: 26 },
      shimmer: true,
      animation: {
        kind: 'calligraphyWave',
        start: 8.0, // Appears at 8th second
        duration: 1.2,
        spread: 0.55,
        rise: 20,
        blur: 5,
        easing: 'easeOutCubic',
      },
    },
  ],
};
