import type { Template } from '../types';
import { DEFAULT_REEL_PHOTOS } from '@/data/events';

const royalGoldReel = {
  primary: '#FFF9E8',
  secondary: '#E5B83B',
  accent: '#FFE29A',
  background: '#0a0606',
};

const roseChampagneReel = {
  primary: '#FFF4EF',
  secondary: '#ECA090',
  accent: '#FFD4C8',
  background: '#1a0a0f',
};

const midnightEmeraldReel = {
  primary: '#F4FFF9',
  secondary: '#7CC098',
  accent: '#FFE695',
  background: '#0a1811',
};

export const beatEditReelTemplate: Template = {
  slug: 'beat-edit-memories-bday',
  name: 'Golden Beat Memories Reel',
  category: 'Birthday',
  price: 499,
  originalPrice: 999,
  videoSrc: '/templates/birthday/bday8.mp4',
  width: 1080,
  height: 1920,
  fps: 30,
  posterTime: 10.6, // Shows Photo #1 from the beat edit immediately on the card preview
  duration: 22,
  fonts: [{ family: 'Cinzel', weights: [400, 600] }],
  reel: {
    introDuration: 10.03, // Untouched AI birthday intro plays cleanly from 0:00 to 0:10.03
    totalDuration: 22.0, // Audio trimmed cleanly to 0:22 with fade-out
    audioSrc: '/audio/audio1.mp3',
    // Exact kick/drum drop timestamps extracted from audio1.mp3 (~135 BPM)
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
      default: 'capcut-mix',
      options: [
        { label: 'Signature CapCut Mix', value: 'capcut-mix' },
        { label: '3D Cards & Cube Spin', value: '3d-cinema' },
        { label: 'Multi-Card & Polaroids', value: 'collage-cards' },
        { label: 'Bass Whip & RGB Glitch', value: 'bass-glitch' },
      ],
    },
    {
      key: 'theme',
      label: 'Reel Frame Accent',
      type: 'select',
      default: 'gold',
      options: [
        { label: '24K Royal Gold', value: 'gold' },
        { label: 'Rose Champagne', value: 'rose' },
        { label: 'Emerald Spark', value: 'emerald' },
      ],
    },
  ],
  themes: [
    { id: 'gold', label: '24K Royal Gold', colors: royalGoldReel },
    { id: 'rose', label: 'Rose Champagne', colors: roseChampagneReel },
    { id: 'emerald', label: 'Emerald Spark', colors: midnightEmeraldReel },
  ],
  // Empty overlay layers so the AI intro video plays completely untouched (0:00-0:10.03)
  layers: [],
};
