import { useState } from 'react';
import {
  ArrowLeft,
  Cake,
  Camera,
  Film,
  Image as ImageIcon,
  Images,
  Play,
  Sparkles,
  Type,
} from 'lucide-react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  DEFAULT_FACE_PHOTO,
  DEFAULT_REEL_PHOTOS,
  type EventKey,
  type InvitationDetails,
} from '@/data/events';
import { TEMPLATES } from '@/templates';
import TemplatePlayer from '@/components/TemplatePlayer';
import OrnateDivider from '@/components/OrnateDivider';
import FaceCropper from '@/components/FaceCropper';
import MultiPhotoUploader from '@/components/MultiPhotoUploader';

type BirthdayCategory = 'without-photo' | 'with-photo' | 'beat-reel';

interface Props {
  details: InvitationDetails;
  eventKey?: EventKey | null;
  birthdayName?: string;
  onBirthdayNameChange?: (name: string) => void;
  onBirthdayPhotoChange?: (photo: string) => void;
  onBirthdayPhotosChange?: (photos: string[]) => void;
  onSelect: (slug: string) => void;
  onBack: () => void;
}

export default function TemplateMarketplace({
  details,
  eventKey,
  birthdayName = '',
  onBirthdayNameChange,
  onBirthdayPhotoChange,
  onBirthdayPhotosChange,
  onSelect,
  onBack,
}: Props) {
  const isBirthday = eventKey === 'birthday';
  const isMehandi = eventKey === 'mehandi';
  const isSangeet = eventKey === 'sangeet';

  const birthdayAll = TEMPLATES.filter((t) => t.category.toLowerCase() === 'birthday');
  const withoutPhotoTemplates = birthdayAll.filter((t) => !t.hasPhoto && !t.reel);
  const withPhotoTemplates = birthdayAll.filter((t) => Boolean(t.hasPhoto) && !t.reel);
  const beatReelTemplates = birthdayAll.filter((t) => Boolean(t.reel));

  const [birthdayTab, setBirthdayTab] = useState<BirthdayCategory>(() => {
    if (details.photos && details.photos.length > 0 && beatReelTemplates.length > 0) {
      return 'beat-reel';
    }
    if (details.photo && withPhotoTemplates.length > 0) {
      return 'with-photo';
    }
    return 'without-photo';
  });
  const [showPhotoUploader, setShowPhotoUploader] = useState(false);
  const [showReelUploader, setShowReelUploader] = useState(true);

  const visibleTemplates = isBirthday
    ? birthdayTab === 'beat-reel'
      ? beatReelTemplates
      : birthdayTab === 'with-photo'
      ? withPhotoTemplates
      : withoutPhotoTemplates
    : TEMPLATES.filter((template) => {
        const cat = template.category.toLowerCase();
        if (isMehandi) return cat === 'mehandi';
        if (isSangeet) return cat === 'sangeet';
        return cat !== 'birthday' && cat !== 'mehandi' && cat !== 'sangeet';
      });

  const resolvedBirthdayName =
    birthdayName.trim() || details.personName?.trim() || 'Aarav';
  const hasCustomPhoto = Boolean(details.photo && details.photo !== DEFAULT_FACE_PHOTO);
  const resolvedPhoto = details.photo || DEFAULT_FACE_PHOTO;
  const userReelPhotos = details.photos ?? [];
  const resolvedReelPhotos = userReelPhotos.length > 0 ? userReelPhotos : DEFAULT_REEL_PHOTOS;

  return (
    <section className="relative mx-auto min-h-[100svh] max-w-7xl px-6 pb-16 pt-28 sm:pb-24 sm:pt-32">
      <button
        onClick={onBack}
        className="mb-10 inline-flex items-center gap-2 font-sans text-sm text-ivory-300/60 transition-colors hover:text-gold-200"
      >
        <ArrowLeft className="h-4 w-4" /> Edit details
      </button>

      <div className="text-center">
        <p className="font-sans text-xs uppercase tracking-[.4em] text-gold-300/70">
          {isBirthday
            ? 'Birthday Cards Collection'
            : isMehandi
            ? 'Mehandi Card Collection'
            : isSangeet
            ? 'Sangeet Card Collection'
            : 'Wedding Card Collection'}
        </p>
        <h2 className="mt-4 font-display text-4xl text-ivory-50 sm:text-5xl">
          {isBirthday
            ? 'Celebrate their special day in gold'
            : isMehandi
            ? 'Choose your royal Mehandi card'
            : isSangeet
            ? 'Choose your royal Sangeet card'
            : 'Choose the look that feels like you'}
        </h2>
        <OrnateDivider className="mt-6" />
        <p className="mx-auto mt-5 max-w-2xl font-serif text-lg text-ivory-300/70">
          {isBirthday
            ? 'Choose from Name-Only calligraphy cards, Portrait-Frame cards, or Beat-Synced 5–10 photo reels. Hover or tap any card to preview.'
            : 'Your details are already carried into every template. Pick a film, customize, and download.'}
        </p>
      </div>

      {/* 3 Birthday Categories */}
      {isBirthday && (
        <div className="mt-10 flex flex-wrap items-center justify-center gap-3">
          <button
            type="button"
            onClick={() => setBirthdayTab('without-photo')}
            className={`inline-flex items-center gap-2.5 rounded-full border px-5 py-2.5 font-sans text-xs uppercase tracking-[0.2em] transition-all duration-300 ${
              birthdayTab === 'without-photo'
                ? 'border-gold-300 bg-gradient-to-r from-gold-400/20 to-gold-300/10 text-gold-100 shadow-glow'
                : 'border-ivory-100/15 bg-ink-800/60 text-ivory-300/70 hover:border-gold-300/40 hover:text-ivory-50'
            }`}
          >
            <Type className="h-3.5 w-3.5 text-gold-300" />
            Without Photo
            <span className="rounded-full bg-ink-900/70 px-2 py-0.5 text-[10px] text-gold-200">
              {withoutPhotoTemplates.length}
            </span>
          </button>

          <button
            type="button"
            onClick={() => setBirthdayTab('with-photo')}
            className={`inline-flex items-center gap-2.5 rounded-full border px-5 py-2.5 font-sans text-xs uppercase tracking-[0.2em] transition-all duration-300 ${
              birthdayTab === 'with-photo'
                ? 'border-gold-300 bg-gradient-to-r from-gold-400/20 to-gold-300/10 text-gold-100 shadow-glow'
                : 'border-ivory-100/15 bg-ink-800/60 text-ivory-300/70 hover:border-gold-300/40 hover:text-ivory-50'
            }`}
          >
            <ImageIcon className="h-3.5 w-3.5 text-gold-300" />
            With Photo
            <span className="rounded-full bg-ink-900/70 px-2 py-0.5 text-[10px] text-gold-200">
              {withPhotoTemplates.length}
            </span>
          </button>

          <button
            type="button"
            onClick={() => setBirthdayTab('beat-reel')}
            className={`inline-flex items-center gap-2.5 rounded-full border px-5 py-2.5 font-sans text-xs uppercase tracking-[0.2em] transition-all duration-300 ${
              birthdayTab === 'beat-reel'
                ? 'border-gold-300 bg-gradient-to-r from-gold-400/20 to-gold-300/10 text-gold-100 shadow-glow'
                : 'border-ivory-100/15 bg-ink-800/60 text-ivory-300/70 hover:border-gold-300/40 hover:text-ivory-50'
            }`}
          >
            <Film className="h-3.5 w-3.5 text-gold-300" />
            Beat Edit (5–10 Photos)
            <span className="rounded-full bg-ink-900/70 px-2 py-0.5 text-[10px] text-gold-200">
              {beatReelTemplates.length}
            </span>
          </button>
        </div>
      )}

      {/* Context Controls Bar: Name / Single Face OR Multi-Photo Reel Uploader */}
      {isBirthday && birthdayTab !== 'beat-reel' && (
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45 }}
          className="ornate-border mx-auto mt-7 max-w-2xl bg-ink-800/70 px-6 py-4 shadow-glow backdrop-blur-sm"
        >
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
            <div className="flex items-center gap-3.5">
              <div className="relative h-14 w-14 shrink-0 overflow-hidden rounded-full border-2 border-gold-300 shadow-glow">
                <img
                  src={resolvedPhoto}
                  alt={hasCustomPhoto ? resolvedBirthdayName : 'Sample portrait'}
                  className="h-full w-full object-cover"
                />
              </div>
              {birthdayTab === 'with-photo' && (
                <div className="sm:hidden">
                  <p className="font-sans text-[10px] uppercase tracking-[0.2em] text-amber-200">
                    {hasCustomPhoto ? 'Your photo active' : 'Sample face active'}
                  </p>
                </div>
              )}
            </div>

            <label className="block flex-1">
              <span className="mb-1 flex items-center justify-between font-sans text-[11px] uppercase tracking-[0.28em] text-gold-300/80">
                <span className="inline-flex items-center gap-1.5">
                  <Cake className="h-3.5 w-3.5 text-gold-300" />
                  Birthday Person&apos;s Name
                </span>
                <span className="inline-flex items-center gap-1 text-[10px] text-ivory-300/50">
                  <Sparkles className="h-3 w-3 text-gold-300/70" />
                  Live preview
                </span>
              </span>
              <div className="field-underline">
                <input
                  type="text"
                  maxLength={24}
                  value={birthdayName}
                  onChange={(e) => onBirthdayNameChange?.(e.target.value)}
                  placeholder="Enter name (e.g. Aarav)"
                  className="!py-1.5 font-serif text-xl text-ivory-50 placeholder-ivory-300/35"
                />
                <span className="underline-bar" />
                <span
                  className="underline-fill"
                  style={{ width: birthdayName ? '100%' : '0%' }}
                />
              </div>
            </label>

            <button
              type="button"
              onClick={() => setShowPhotoUploader((prev) => !prev)}
              className={`shrink-0 ${
                birthdayTab === 'with-photo' && !hasCustomPhoto
                  ? 'btn-gold !px-4 !py-2.5 !text-xs'
                  : 'btn-ghost !px-4 !py-2.5 !text-xs'
              }`}
            >
              <Camera className="h-3.5 w-3.5" />
              {hasCustomPhoto ? 'Change Photo' : 'Upload Photo'}
            </button>
          </div>

          {birthdayTab === 'with-photo' && !hasCustomPhoto && !showPhotoUploader && (
            <p className="mt-3 border-t border-ivory-100/10 pt-3 font-serif text-sm text-amber-200/90">
              Showing a sample man&apos;s portrait below — upload your photo to replace it with their face across all cards.
            </p>
          )}

          <AnimatePresence>
            {showPhotoUploader && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                className="overflow-hidden"
              >
                <div className="mt-4 border-t border-ivory-100/10 pt-4">
                  <FaceCropper
                    compact
                    value={hasCustomPhoto ? details.photo : ''}
                    onChange={(cropped) => onBirthdayPhotoChange?.(cropped)}
                  />
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>
      )}

      {isBirthday && birthdayTab === 'beat-reel' && (
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45 }}
          className="mx-auto mt-8 max-w-3xl"
        >
          <div className="mb-3 flex items-center justify-between px-1">
            <span className="inline-flex items-center gap-2 font-sans text-xs uppercase tracking-[0.25em] text-gold-300/80">
              <Images className="h-4 w-4 text-gold-300" />
              Beat-Synced Photo Montage (5–10 Photos)
            </span>
            <button
              type="button"
              onClick={() => setShowReelUploader((prev) => !prev)}
              className="font-sans text-xs text-ivory-300/60 underline-offset-4 hover:text-gold-200 hover:underline"
            >
              {showReelUploader ? 'Hide uploader' : 'Edit photos'}
            </button>
          </div>

          <AnimatePresence>
            {showReelUploader && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                className="overflow-hidden"
              >
                <MultiPhotoUploader
                  value={userReelPhotos}
                  onChange={(photos) => onBirthdayPhotosChange?.(photos)}
                  min={5}
                  max={10}
                />
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>
      )}

      <div
        className={`mt-14 grid gap-7 ${
          visibleTemplates.length === 3
            ? 'md:grid-cols-2 lg:grid-cols-3'
            : visibleTemplates.length === 2
            ? 'mx-auto max-w-4xl md:grid-cols-2'
            : visibleTemplates.length === 1
            ? 'mx-auto max-w-md grid-cols-1'
            : 'md:grid-cols-2 lg:grid-cols-3'
        }`}
      >
        {visibleTemplates.map((template, index) => {
          const previewData = {
            groom: details.groomName,
            bride: details.brideName,
            brideName: details.brideName,
            groomName: details.groomName,
            venue: details.venue,
            address: details.address,
            eventDateTime: details.eventDateTime,
            name: isBirthday
              ? resolvedBirthdayName
              : details.personName || details.groomName || details.brideName || 'Aarav',
            photo: resolvedPhoto,
            photos: resolvedReelPhotos,
            date: details.eventDateTime ? details.eventDateTime.slice(0, 10) : '',
            heading: isMehandi
              ? (template.fields.find((f) => f.key === 'heading')?.default as string) ||
                'MEHANDI CEREMONY'
              : 'WEDDING INVITATION',
            theme: template.themes[0]?.id ?? 'gold',
            extra: details.venue,
            extraEnabled: Boolean(details.venue),
          };

          return (
            <motion.article
              key={template.slug}
              initial={{ opacity: 0, y: 25 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1 }}
              className="rounded-2xl border border-ivory-100/10 bg-ink-800/60 p-4"
            >
              <TemplatePlayer
                template={template}
                data={previewData}
                themeId={template.themes[0]?.id ?? 'gold'}
                previewOnHover
              />
              <div className="flex items-end justify-between px-2 pb-2 pt-5">
                <div>
                  <p className="font-sans text-xs uppercase tracking-[.25em] text-gold-300/70">
                    {template.category}
                    {template.reel
                      ? ' · Beat Reel'
                      : template.hasPhoto
                      ? ' · With Photo'
                      : ''}
                  </p>
                  <h3 className="mt-1 font-display text-2xl text-ivory-50">{template.name}</h3>
                  <p className="mt-1 flex items-center gap-2 font-serif text-ivory-300/75">
                    <span className="font-sans text-xs font-semibold uppercase tracking-[0.16em] text-gold-200">
                      Free
                    </span>
                    <span className="text-sm text-ivory-300/45 line-through">₹{template.price}</span>
                    <span className="rounded-full border border-gold-400/30 bg-gold-400/10 px-2 py-0.5 font-sans text-[9px] uppercase tracking-[0.18em] text-gold-200">
                      Limited time
                    </span>
                  </p>
                </div>
                <button onClick={() => onSelect(template.slug)} className="btn-gold !px-5 !py-3">
                  <Play className="h-4 w-4" /> Use template
                </button>
              </div>
            </motion.article>
          );
        })}
      </div>
    </section>
  );
}
