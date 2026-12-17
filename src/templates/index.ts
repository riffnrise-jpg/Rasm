import { beachWeddingTemplate } from './wedding/beach-wedding-1';
import { royalBirthdayTemplate } from './birthday/birthday-1';
import { enchantedButterflyTemplate } from './birthday/birthday-2';
import { sparklerNightTemplate } from './birthday/birthday-3';
import { goldenSandTemplate } from './birthday/birthday-4';
import { floralExpressTemplate } from './birthday/birthday-5';
import { silkLoomTemplate } from './birthday/birthday-6';
import { origamiPhotoFrameTemplate } from './birthday/birthday-7';
import { beatEditReelTemplate } from './birthday/birthday-8';
import { neonPulseReelTemplate } from './birthday/birthday-9';
import { mehandiRoyalBloomTemplate } from './wedding/mehandi-1';
import { mehandiJharokhaArchTemplate } from './wedding/mehandi-2';
import { mehandiImperialLotusTemplate } from './wedding/mehandi-3';
import { sangeetMidnightMoonTemplate } from './wedding/sangeet-1';
import { sangeetDarbarHallTemplate } from './wedding/sangeet-2';
import { sangeetCourtyardFestoonTemplate } from './wedding/sangeet-3';
import type { Template } from './types';

export const WEDDING_TEMPLATES: Template[] = [
  sangeetMidnightMoonTemplate,
  sangeetDarbarHallTemplate,
  sangeetCourtyardFestoonTemplate,
  mehandiRoyalBloomTemplate,
  mehandiJharokhaArchTemplate,
  mehandiImperialLotusTemplate,
  beachWeddingTemplate,
];

export const BIRTHDAY_TEMPLATES: Template[] = [
  neonPulseReelTemplate,
  beatEditReelTemplate,
  origamiPhotoFrameTemplate,
  royalBirthdayTemplate,
  enchantedButterflyTemplate,
  sparklerNightTemplate,
  goldenSandTemplate,
  floralExpressTemplate,
  silkLoomTemplate,
];

export const TEMPLATES: Template[] = [...WEDDING_TEMPLATES, ...BIRTHDAY_TEMPLATES];

export const TEMPLATE_MAP: Record<string, Template> = Object.fromEntries(
  TEMPLATES.map((template) => [template.slug, template])
);
