import type { Template } from '../types';

// Origami Paper Gold trim (harmonizes with the folded gold leaves & frame borders)
const origamiGold = {
  primary: '#FFF8E7',
  secondary: '#C99F54', // Warm Folded Origami Gold
  accent: '#E8CFA0',
  background: '#162C46',
};

// Royal Crimson Origami Trim
const origamiCrimson = {
  primary: '#FFF4F2',
  secondary: '#B23A32', // Matches the folded crimson "HAPPY BDAY" paper
  accent: '#E8A598',
  background: '#162C46',
};

// Midnight Sapphire Trim
const origamiSapphire = {
  primary: '#F5F9FF',
  secondary: '#2B5B9E', // Matches the deep sapphire paper tones
  accent: '#9EC2F0',
  background: '#162C46',
};

export const origamiPhotoFrameTemplate: Template = {
  slug: 'origami-frame-bday',
  name: 'Origami Gold Portrait Frame',
  category: 'Birthday',
  hasPhoto: true,
  price: 449,
  originalPrice: 899,
  videoSrc: '/templates/birthday/bday7.mp4',
  width: 1080,
  height: 1920,
  fps: 30,
  posterTime: 9.0,
  duration: 10,
  fonts: [
    { family: 'Cinzel', weights: [400, 600] },
    { family: 'Cormorant Garamond', weights: [400, 600] },
  ],
  fields: [
    {
      key: 'photo',
      label: 'Portrait Face Photo',
      type: 'image',
      default: '/placeholders/default-face.jpg',
    },
    {
      key: 'theme',
      label: 'Inner Frame Trim',
      type: 'select',
      default: 'origami-gold',
      options: [
        { label: 'Origami Gold Trim', value: 'origami-gold' },
        { label: 'Crimson Paper Trim', value: 'crimson' },
        { label: 'Sapphire Paper Trim', value: 'sapphire' },
      ],
    },
  ],
  themes: [
    { id: 'origami-gold', label: 'Origami Gold Trim', colors: origamiGold },
    { id: 'crimson', label: 'Crimson Paper Trim', colors: origamiCrimson },
    { id: 'sapphire', label: 'Sapphire Paper Trim', colors: origamiSapphire },
  ],
  layers: [
    {
      type: 'image',
      id: 'photo',
      src: '{photo}',
      x: 0.524, // Centered horizontally inside the origami frame cutout
      y: 0.660, // Centered vertically inside the white opening (0.50..0.82)
      widthRatio: 0.48, // Covers 0.284..0.764 cleanly while leaving all ornate outer origami borders visible
      heightRatio: 0.325, // Covers 0.497..0.823 cleanly from top inner edge to bottom inner edge
      shape: 'rect',
      borderRadius: 4,
      border: { color: 'secondary', width: 5 },
      shimmer: true, // Glass specular sheen gliding across the portrait
      sparkle: true, // Subtle twinkling golden celebration stars
      animation: {
        kind: 'cinematicReveal', // Smooth fade + Ken Burns portrait zoom settle inside the fixed cutout
        start: 8.0, // Appears from 0:08 and shines through 0:10
        duration: 1.1,
        easing: 'easeOutCubic',
      },
    },
  ],
};
