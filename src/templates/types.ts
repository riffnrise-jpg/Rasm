import type { ReelOverlayEffect, ReelStylePresetId, ReelTransitionId } from '@/engine/effects/types';

export type Easing = 'easeOutCubic' | 'easeInOutCubic' | 'linear';
export type AnimationKind =
  | 'cinematicReveal'
  | 'calligraphyWave'
  | 'goldShimmer'
  | 'letterStagger'
  | 'fadeUp'
  | 'fade'
  | 'scaleIn'
  | 'drawOn'
  | 'sway'
  | 'pulse'
  | 'none';

export interface Animation {
  kind: AnimationKind;
  start: number;
  duration: number;
  easing: Easing;
  exit?: number;
  spread?: number;
  seed?: number;
  blur?: number;
  rise?: number;
  tracking?: number;
  shimmer?: boolean;
}

export interface TemplateField {
  key: string;
  label: string;
  type: 'text' | 'date' | 'toggle' | 'select' | 'image' | 'photos';
  default: string | boolean | string[];
  maxLength?: number;
  optional?: boolean;
  options?: { label: string; value: string }[];
}

export interface Theme {
  id: string;
  label: string;
  colors: { primary: string; secondary: string; accent: string; background?: string };
}

export interface TextLayer {
  type: 'text';
  id: string;
  content: string;
  fontFamily: string;
  sizeRatio: number;
  weight: number;
  align: CanvasTextAlign;
  x: number;
  y: number;
  rotation?: number;
  maxWidthRatio?: number;
  lineHeight?: number;
  letterSpacing?: number;
  fill: string | { from: string; to: string };
  shadow?: { color: string; blur: number; offsetX?: number; offsetY?: number };
  outline?: { color: string; width?: number };
  glow?: { color: string; blur: number };
  shimmer?: boolean;
  sparkle?: boolean;
  sandy?: boolean;
  silk?: boolean;
  animation?: Animation;
}

export interface OrnamentLayer {
  type: 'ornament';
  id: string;
  svgPath: string;
  x: number;
  y: number;
  widthRatio: number;
  strokeOrFill: 'stroke' | 'fill';
  color: string;
  animation?: Animation;
}

export interface ImageLayer {
  type: 'image';
  id: string;
  src: string;
  x: number;
  y: number;
  widthRatio: number;
  heightRatio?: number;
  shape?: 'circle' | 'square' | 'rect';
  borderRadius?: number;
  border?: { color: string; width?: number };
  shadow?: { color: string; blur: number; offsetX?: number; offsetY?: number };
  shimmer?: boolean;
  sparkle?: boolean;
  animation?: Animation;
}

export type Layer = TextLayer | OrnamentLayer | ImageLayer;

export interface BeatReelConfig {
  introDuration: number;
  totalDuration: number;
  audioSrc: string;
  beats: number[];
  halfBeatInterval?: number;
  minPhotos?: number;
  maxPhotos?: number;
  defaultPhotos: string[];
  defaultStyle?: ReelStylePresetId;
  transitions?: ReelTransitionId[];
  overlays?: ReelOverlayEffect[];
}

export interface Template {
  slug: string;
  name: string;
  category: string;
  hasPhoto?: boolean;
  reel?: BeatReelConfig;
  price: number;
  originalPrice: number;
  videoSrc: string;
  width: number;
  height: number;
  fps: number;
  posterTime: number;
  duration?: number;
  fonts: { family: string; weights: number[] }[];
  fields: TemplateField[];
  themes: Theme[];
  camera?: { from: number; to: number; start: number; end: number; origin: [number, number]; easing: Easing; applyToVideo: boolean };
  layers: Layer[];
  music?: string;
}

export type TemplateData = Record<string, string | boolean | string[] | undefined>;
