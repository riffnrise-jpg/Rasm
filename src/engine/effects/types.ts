export type ReelTransitionId =
  | 'card3DFlip'
  | 'card3DCubeLeft'
  | 'card3DCubeUp'
  | 'card3DFanDeck'
  | 'card3DSpinZoom'
  | 'card3DCarouselArc'
  | 'quadGridZoom'
  | 'triptychFilmstrip'
  | 'polaroidStack'
  | 'mosaic9Fill'
  | 'neonSplitScreen'
  | 'neonFrameCascade'
  | 'whipPanBlur'
  | 'warpZoomSpin'
  | 'glitchRgbSlice'
  | 'kaleidoPrism'
  | 'liquidRipple'
  | 'rgbSplitZoom'
  | 'cyberMirrorTile'
  | 'multiSlitCurtain'
  | 'diagonalRibbonCut'
  | 'starburstIris'
  | 'diamondMask'
  | 'irisMask';

export type ReelStylePresetId =
  | 'capcut-mix'
  | 'neon-cyber'
  | '3d-cinema'
  | 'collage-cards'
  | 'bass-glitch';

export type ReelOverlayEffect =
  | 'filmBurnLeak'
  | 'confettiBokeh'
  | 'prismDust'
  | 'anamorphicStreak'
  | 'neonLaserGrid'
  | 'cyberSparks';

export interface ReelChoreographyPreset {
  id: ReelStylePresetId;
  label: string;
  transitions: ReelTransitionId[];
  overlays: ReelOverlayEffect[];
}

export const ALL_REEL_TRANSITIONS: ReelTransitionId[] = [
  'warpZoomSpin',
  'card3DFlip',
  'quadGridZoom',
  'whipPanBlur',
  'card3DCubeLeft',
  'glitchRgbSlice',
  'triptychFilmstrip',
  'card3DFanDeck',
  'liquidRipple',
  'polaroidStack',
  'card3DSpinZoom',
  'kaleidoPrism',
  'mosaic9Fill',
  'rgbSplitZoom',
  'neonSplitScreen',
  'card3DCarouselArc',
  'cyberMirrorTile',
  'neonFrameCascade',
  'card3DCubeUp',
  'multiSlitCurtain',
  'diagonalRibbonCut',
  'starburstIris',
  'diamondMask',
  'irisMask',
];

export const REEL_STYLE_PRESETS: Record<ReelStylePresetId, ReelChoreographyPreset> = {
  'capcut-mix': {
    id: 'capcut-mix',
    label: 'Signature CapCut Mix',
    transitions: [
      'warpZoomSpin',
      'card3DFlip',
      'quadGridZoom',
      'whipPanBlur',
      'card3DCubeLeft',
      'glitchRgbSlice',
      'triptychFilmstrip',
      'card3DFanDeck',
      'liquidRipple',
      'polaroidStack',
      'card3DSpinZoom',
      'kaleidoPrism',
      'mosaic9Fill',
    ],
    overlays: ['filmBurnLeak', 'confettiBokeh', 'anamorphicStreak', 'prismDust'],
  },
  'neon-cyber': {
    id: 'neon-cyber',
    label: 'Neon Pulse & Cyber 3D',
    transitions: [
      'rgbSplitZoom',
      'rgbSplitZoom',
      'neonSplitScreen',
      'card3DCarouselArc',
      'multiSlitCurtain',
      'cyberMirrorTile',
      'card3DCubeLeft',
      'neonFrameCascade',
      'diagonalRibbonCut',
      'glitchRgbSlice',
      'whipPanBlur',
      'card3DFlip',
      'mosaic9Fill',
    ],
    overlays: ['neonLaserGrid', 'cyberSparks', 'anamorphicStreak'],
  },
  '3d-cinema': {
    id: '3d-cinema',
    label: '3D Cards & Cube Spin',
    transitions: [
      'card3DSpinZoom',
      'card3DFlip',
      'card3DCubeLeft',
      'card3DCarouselArc',
      'card3DFanDeck',
      'card3DFlip',
      'card3DSpinZoom',
      'card3DFanDeck',
      'card3DCubeLeft',
      'card3DCarouselArc',
      'card3DSpinZoom',
      'card3DFlip',
      'card3DFanDeck',
    ],
    overlays: ['anamorphicStreak', 'confettiBokeh', 'prismDust'],
  },
  'collage-cards': {
    id: 'collage-cards',
    label: 'Multi-Card & Polaroids',
    transitions: [
      'irisMask',
      'quadGridZoom',
      'neonSplitScreen',
      'polaroidStack',
      'neonFrameCascade',
      'triptychFilmstrip',
      'multiSlitCurtain',
      'mosaic9Fill',
      'diagonalRibbonCut',
      'card3DFanDeck',
      'quadGridZoom',
      'starburstIris',
      'polaroidStack',
    ],
    overlays: ['filmBurnLeak', 'confettiBokeh', 'prismDust'],
  },
  'bass-glitch': {
    id: 'bass-glitch',
    label: 'Bass Whip & RGB Glitch',
    transitions: [
      'warpZoomSpin',
      'glitchRgbSlice',
      'cyberMirrorTile',
      'whipPanBlur',
      'rgbSplitZoom',
      'kaleidoPrism',
      'liquidRipple',
      'card3DSpinZoom',
      'glitchRgbSlice',
      'whipPanBlur',
      'diamondMask',
      'cyberMirrorTile',
      'liquidRipple',
    ],
    overlays: ['anamorphicStreak', 'neonLaserGrid', 'cyberSparks'],
  },
};

export interface BeatRenderContext {
  cw: number;
  ch: number;
  time: number;
  beatIdx: number;
  localT: number;
  beatDur: number;
  transP: number;
  currScale: number;
  tilt: number;
  secondaryColor: string;
  accentColor: string;
  currImg: HTMLImageElement;
  prevImg: HTMLImageElement | null;
  photos: HTMLImageElement[];
}
