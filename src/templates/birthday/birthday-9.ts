import type { Template } from '../types';
import { DEFAULT_REEL_PHOTOS } from '@/data/events';

const electricCyanNeon = {
  primary: '#F2FAFF',
  secondary: '#38BDF8',
  accent: '#F472B6',
  background: '#050814',
};

const tokyoPinkCyan = {
  primary: '#FFF2F8',
  secondary: '#F472B6',
  accent: '#22D3EE',
  background: '#0d0614',
};

const midnightVoltageGold = {
  primary: '#FFFDF0',
  secondary: '#FACC15',
  accent: '#38BDF8',
  background: '#070914',
};

export const neonPulseReelTemplate: Template = {
  slug: 'neon-pulse-memories-bday',
  name: 'Neon City Beat Reel',
  category: 'Birthday',
  price: 499,
  originalPrice: 999,
  videoSrc: '/templates/birthday/bday9.mp4',
  width: 1080,
  height: 1920,
  fps: 30,
  posterTime: 10.6,
  duration: 22,
  fonts: [{ family: 'Cinzel', weights: [400, 600] }],
  reel: {
    introDuration: 10.03,
    totalDuration: 22.0,
    audioSrc: '/audio/audio1.mp3',
    defaultStyle: 'neon-cyber',
    beats: [
      10.03,
      11.14,
      12.03,
      12.91,
      13.80,
      14.69,
      15.58,
      16.47,
      17.36,
      18.25,
      19.14,
      20.02,
      20.91,
    ],
    halfBeatInterval: 0.4445,
    minPhotos: 5,
    maxPhotos: 10,
    defaultPhotos: DEFAULT_REEL_PHOTOS,
  },
  fields: [
    {
      key: 'photos',
      label: 'Celebration Photos (5–10 images)',
      type: 'photos',
      default: [],
    },
    {
      key: 'style',
      label: 'CapCut Motion & Effects Pack',
      type: 'select',
      default: 'neon-cyber',
      options: [
        { label: 'Neon Pulse & Cyber 3D', value: 'neon-cyber' },
        { label: 'Bass Whip & RGB Glitch', value: 'bass-glitch' },
        { label: '3D Cards & Cube Spin', value: '3d-cinema' },
        { label: 'Multi-Card & Polaroids', value: 'collage-cards' },
      ],
    },
    {
      key: 'theme',
      label: 'Neon Glow Palette',
      type: 'select',
      default: 'cyan',
      options: [
        { label: 'Electric Cyan & Pink', value: 'cyan' },
        { label: 'Tokyo Magenta Glow', value: 'magenta' },
        { label: 'Midnight Voltage Gold', value: 'voltage' },
      ],
    },
  ],
  themes: [
    { id: 'cyan', label: 'Electric Cyan & Pink', colors: electricCyanNeon },
    { id: 'magenta', label: 'Tokyo Magenta Glow', colors: tokyoPinkCyan },
    { id: 'voltage', label: 'Midnight Voltage Gold', colors: midnightVoltageGold },
  ],
  // Empty overlay layers so bday9.mp4 intro plays untouched (0:00–0:10.03)
  layers: [],
};
