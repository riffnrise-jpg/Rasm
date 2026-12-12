import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowLeft, ArrowRight, Camera, Check, Sparkles } from 'lucide-react';
import { EVENTS, type InvitationDetails } from '@/data/events';
import Motif from '@/components/Motif';
import OrnateDivider from '@/components/OrnateDivider';
import FaceCropper from '@/components/FaceCropper';

interface BirthdayIntakeProps {
  initialDetails?: InvitationDetails | null;
  onSubmit: (details: InvitationDetails) => void;
  onBack: () => void;
}

export default function BirthdayIntake({
  initialDetails,
  onSubmit,
  onBack,
}: BirthdayIntakeProps) {
  const event = EVENTS.birthday;
  const TOTAL = 2;

  const [step, setStep] = useState(0); // 0 = Name, 1 = Face Photo, 2 = Review
  const [personName, setPersonName] = useState(initialDetails?.personName ?? '');
  const [photo, setPhoto] = useState(initialDetails?.photo ?? '');
  const [error, setError] = useState('');

  const isReview = step >= TOTAL;

  const handleNextFromName = () => {
    if (!personName.trim()) {
      setError('Please enter the birthday person’s name to personalize your cards.');
      return;
    }
    setError('');
    setStep(1);
  };

  const handleBack = () => {
    if (step === 0) {
      onBack();
      return;
    }
    setError('');
    setStep((s) => s - 1);
  };

  const buildDetails = (includePhoto = true): InvitationDetails => ({
    brideName: personName.trim(),
    groomName: personName.trim(),
    venue: '',
    address: '',
    eventDateTime: '',
    personName: personName.trim(),
    photo: includePhoto ? photo : '',
  });

  return (
    <section className="relative mx-auto flex min-h-[100svh] max-w-2xl flex-col px-6 pb-16 pt-28 sm:pb-20 sm:pt-32">
      <motion.button
        initial={{ opacity: 0, x: -10 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ duration: 0.5 }}
        onClick={handleBack}
        className="mb-10 inline-flex items-center gap-2 font-sans text-sm text-ivory-300/60 transition-colors hover:text-gold-200"
      >
        <ArrowLeft className="h-4 w-4" />
        {step === 0 ? 'Back to Home' : 'Back'}
      </motion.button>

      {/* Event badge */}
      <div className="mb-8 flex flex-col items-center text-center">
        <div
          className="mb-4 flex h-14 w-14 items-center justify-center rounded-full border"
          style={{ borderColor: `${event.hex}66`, background: `${event.hex}1a` }}
        >
          <Motif motif={event.motif} className="h-8 w-8" color={event.hexLight} />
        </div>
        <p className="font-sans text-xs uppercase tracking-[0.3em]" style={{ color: event.hexLight }}>
          Birthday Cards · {event.tagline}
        </p>
      </div>

      {/* Progress vine */}
      <ProgressVine accent={event.hex} total={TOTAL} step={step} />

      <div className="relative mt-12 flex flex-1 flex-col">
        <AnimatePresence mode="wait">
          {step === 0 && (
            <motion.div
              key="bday-step-name"
              initial={{ opacity: 0, x: 40 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -40 }}
              transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
              className="flex flex-1 flex-col"
            >
              <div className="mb-2 flex items-center gap-2">
                <Sparkles className="h-4 w-4" style={{ color: event.hexLight }} />
                <span className="font-sans text-xs uppercase tracking-[0.3em] text-ivory-300/50">
                  Step 1 of {TOTAL}
                </span>
              </div>
              <h2 className="font-display text-3xl text-ivory-50 sm:text-4xl">
                Who is celebrating their birthday?
              </h2>
              <p className="mt-2 font-serif text-base text-ivory-300/65">
                Their name will be inscribed dynamically across our royal birthday films.
              </p>

              <div className="field-underline mt-8">
                <input
                  autoFocus
                  type="text"
                  maxLength={24}
                  value={personName}
                  onChange={(e) => {
                    setPersonName(e.target.value);
                    if (error && e.target.value.trim()) setError('');
                  }}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') handleNextFromName();
                  }}
                  placeholder="e.g. Aarav"
                  className="font-serif text-xl"
                />
                <span className="underline-bar" />
                <motion.span
                  className="underline-fill"
                  animate={{ width: personName ? '100%' : '0%' }}
                  transition={{ duration: 0.4 }}
                  style={{ background: event.hex }}
                />
              </div>

              <AnimatePresence>
                {error && (
                  <motion.p
                    initial={{ opacity: 0, y: -6 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -6 }}
                    className="mt-3 font-sans text-sm text-gold-300"
                  >
                    {error}
                  </motion.p>
                )}
              </AnimatePresence>

              <div className="mt-auto flex justify-end pt-12">
                <button
                  onClick={handleNextFromName}
                  className="btn-gold group"
                  style={{
                    backgroundImage: `linear-gradient(120deg, ${event.hexLight}, ${event.hex} 50%, ${event.hexDeep})`,
                  }}
                >
                  Continue
                  <ArrowRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1" />
                </button>
              </div>
            </motion.div>
          )}

          {step === 1 && (
            <motion.div
              key="bday-step-photo"
              initial={{ opacity: 0, x: 40 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -40 }}
              transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
              className="flex flex-1 flex-col"
            >
              <div className="mb-2 flex items-center gap-2">
                <Camera className="h-4 w-4" style={{ color: event.hexLight }} />
                <span className="font-sans text-xs uppercase tracking-[0.3em] text-ivory-300/50">
                  Step 2 of {TOTAL} · Optional
                </span>
              </div>
              <h2 className="font-display text-3xl text-ivory-50 sm:text-4xl">
                Add a circular face photo
              </h2>
              <p className="mt-2 font-serif text-base text-ivory-300/65">
                Upload a photo of {personName.trim() || 'the birthday star'} and frame just their face inside the golden circle — used automatically on photo-frame birthday cards.
              </p>

              <div className="mt-7">
                <FaceCropper value={photo} onChange={setPhoto} />
              </div>

              <div className="mt-auto flex flex-wrap items-center justify-between gap-4 pt-10">
                <button
                  type="button"
                  onClick={() => {
                    setPhoto('');
                    setStep(2);
                  }}
                  className="btn-ghost !text-xs"
                >
                  Skip photo for now
                </button>

                <button
                  type="button"
                  onClick={() => setStep(2)}
                  className="btn-gold group"
                  style={{
                    backgroundImage: `linear-gradient(120deg, ${event.hexLight}, ${event.hex} 50%, ${event.hexDeep})`,
                  }}
                >
                  {photo ? 'Use Face Photo' : 'Continue'}
                  <ArrowRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1" />
                </button>
              </div>
            </motion.div>
          )}

          {isReview && (
            <motion.div
              key="bday-review"
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
              className="flex flex-1 flex-col items-center"
            >
              <h2 className="mb-2 text-center font-display text-3xl text-ivory-50 sm:text-4xl">
                Your birthday card, previewed
              </h2>
              <p className="mb-8 text-center font-serif text-ivory-300/70">
                Everything in its place. Ready to become a film.
              </p>

              <div
                className="ornate-border relative w-full max-w-md overflow-hidden bg-gradient-to-b from-ink-700/80 to-ink-900/90 px-8 py-10 text-center shadow-glow-lg"
                style={{ borderColor: `${event.hex}55` }}
              >
                <div
                  className="pointer-events-none absolute -right-10 -top-10 opacity-10"
                  style={{ color: event.hex }}
                >
                  <Motif motif={event.motif} className="h-36 w-36" color={event.hex} />
                </div>
                <div
                  className="pointer-events-none absolute -bottom-10 -left-10 rotate-180 opacity-10"
                  style={{ color: event.hex }}
                >
                  <Motif motif={event.motif} className="h-36 w-36" color={event.hex} />
                </div>

                <p
                  className="font-sans text-xs uppercase tracking-[0.4em]"
                  style={{ color: event.hexLight }}
                >
                  Birthday Celebration
                </p>

                <OrnateDivider className="my-6" color={event.hex} />

                {photo && (
                  <div className="mx-auto mb-5 h-28 w-28 overflow-hidden rounded-full border-2 border-gold-300 shadow-glow">
                    <img
                      src={photo}
                      alt={personName}
                      className="h-full w-full object-cover"
                    />
                  </div>
                )}

                <h3 className="font-display text-4xl text-ivory-50 sm:text-5xl">
                  <span className="font-serif italic text-gold-300">{personName.trim()}</span>
                </h3>

                <p className="mt-4 font-sans text-[11px] uppercase tracking-[0.25em] text-ivory-300/50">
                  {photo ? 'Name & circular portrait ready' : 'Name personalization ready'}
                </p>
              </div>

              <div className="mt-10">
                <button
                  onClick={() => onSubmit(buildDetails(true))}
                  className="btn-gold animate-glowPulse group"
                  style={{
                    backgroundImage: `linear-gradient(120deg, ${event.hexLight}, ${event.hex} 50%, ${event.hexDeep})`,
                  }}
                >
                  <Check className="h-4 w-4" />
                  Show Me The Birthday Cards
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </section>
  );
}

function ProgressVine({
  accent,
  total,
  step,
}: {
  accent: string;
  total: number;
  step: number;
}) {
  return (
    <div className="flex items-center justify-center gap-2">
      {Array.from({ length: total }).map((_, i) => {
        const filled = i < step;
        const active = i === step;
        return (
          <div key={i} className="flex items-center">
            <motion.div
              animate={{
                scale: active ? 1.3 : 1,
                backgroundColor: filled || active ? accent : 'rgba(247,241,230,0.2)',
              }}
              transition={{ duration: 0.4 }}
              className="h-2 w-2 rounded-full"
            />
            {i < total - 1 && (
              <div className="mx-1 h-px w-8 bg-ivory-300/15">
                <motion.div
                  className="h-px"
                  style={{ background: accent }}
                  animate={{ width: i < step ? '100%' : '0%' }}
                  transition={{ duration: 0.5 }}
                />
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}
