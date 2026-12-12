import { motion } from 'framer-motion';
import {
  ArrowRight,
  Sparkles,
  Film,
  PenLine,
  Clapperboard,
  Heart,
  Cake,
  CalendarHeart,
  Home,
  Baby,
  CheckCircle2,
} from 'lucide-react';
import OrnateDivider from '@/components/OrnateDivider';
import Motif from '@/components/Motif';

interface HeroProps {
  onSelectWedding: () => void;
  onSelectBirthday: () => void;
}

const fadeUp = {
  hidden: { opacity: 0, y: 28 },
  show: (i = 0) => ({
    opacity: 1,
    y: 0,
    transition: { duration: 0.9, delay: i * 0.14, ease: [0.22, 1, 0.36, 1] as const },
  }),
};

const STEPS = [
  {
    icon: Clapperboard,
    title: 'Pick your occasion',
    body: 'Choose from Indian wedding ceremonies, milestone birthdays, and celebratory keepsakes.',
  },
  {
    icon: PenLine,
    title: 'Personalize in seconds',
    body: 'Share your event details—or just enter a birthday name—and watch your card update live.',
  },
  {
    icon: Film,
    title: 'Download in Full HD',
    body: 'Customize calligraphy and gold themes, then export a studio-grade video ready to share.',
  },
];

const EXPANDING_OCCASIONS = [
  {
    icon: CalendarHeart,
    title: 'Anniversary Cards',
    subtitle: 'Silver, golden & milestone years',
  },
  {
    icon: Home,
    title: 'Griha Pravesh',
    subtitle: 'Warm housewarming invitations',
  },
  {
    icon: Baby,
    title: 'Baby Shower & Naming',
    subtitle: 'Gentle blessings & announcements',
  },
];

const HIGHLIGHTS = [
  '1080p Full HD Video Cards',
  'Royal 24K Gold Calligraphy',
  'Live Instant Preview',
  'No Editing Software Needed',
];

export default function Hero({ onSelectWedding, onSelectBirthday }: HeroProps) {
  return (
    <div className="relative">
      {/* HERO */}
      <section className="relative flex min-h-[100svh] flex-col items-center justify-center px-6 pt-24 pb-16 text-center">
        <motion.div
          variants={fadeUp}
          initial="hidden"
          animate="show"
          className="mb-6 inline-flex items-center gap-2 rounded-full border border-gold-400/30 bg-ink-800/70 px-4 py-1.5 backdrop-blur-sm"
        >
          <Sparkles className="h-3.5 w-3.5 text-gold-300" />
          <span className="font-sans text-[11px] uppercase tracking-[0.35em] text-gold-200">
            CardBharat · कार्डभारत
          </span>
        </motion.div>

        <motion.h1
          variants={fadeUp}
          custom={1}
          initial="hidden"
          animate="show"
          className="max-w-4xl text-balance font-display text-5xl leading-[1.08] text-ivory-50 sm:text-6xl md:text-7xl"
        >
          Craft unforgettable
          <span className="block text-shimmer">cinematic video cards</span>
          <span className="mt-2 block font-serif text-3xl italic text-gold-200/90 sm:text-4xl">
            for every celebration.
          </span>
        </motion.h1>

        <motion.p
          variants={fadeUp}
          custom={2}
          initial="hidden"
          animate="show"
          className="mt-8 max-w-2xl text-balance font-serif text-lg leading-relaxed text-ivory-300/80 sm:text-xl"
        >
          From grand Indian wedding ceremonies to heartfelt birthday wishes — CardBharat turns your
          special details into luminous, personalized invitation films in minutes.
        </motion.p>

        <motion.div
          variants={fadeUp}
          custom={3}
          initial="hidden"
          animate="show"
          className="mt-10 flex flex-col items-center justify-center gap-4 sm:flex-row"
        >
          <button onClick={onSelectWedding} className="btn-gold animate-glowPulse group w-full sm:w-auto">
            <Heart className="h-4 w-4" />
            Create Wedding Card
            <ArrowRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1" />
          </button>
          <button onClick={onSelectBirthday} className="btn-ghost group w-full sm:w-auto">
            <Cake className="h-4 w-4 text-gold-300" />
            Create Birthday Card
            <ArrowRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1" />
          </button>
        </motion.div>

        <motion.div
          variants={fadeUp}
          custom={4}
          initial="hidden"
          animate="show"
          className="mt-10 flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-ivory-300/60"
        >
          {HIGHLIGHTS.map((item) => (
            <span key={item} className="inline-flex items-center gap-1.5 font-sans text-xs tracking-wide">
              <CheckCircle2 className="h-3.5 w-3.5 text-gold-300/80" />
              {item}
            </span>
          ))}
        </motion.div>

        {/* scroll hint */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1.5, duration: 1 }}
          className="mt-14 hidden sm:block"
        >
          <div className="flex flex-col items-center gap-2 text-gold-300/60">
            <motion.div
              animate={{ y: [0, 6, 0] }}
              transition={{ duration: 1.8, repeat: Infinity, ease: 'easeInOut' }}
              className="h-8 w-px bg-gradient-to-b from-gold-300/60 to-transparent"
            />
          </div>
        </motion.div>
      </section>

      {/* CARD COLLECTIONS */}
      <section id="occasions" className="relative px-6 py-20 sm:py-28">
        <div className="mx-auto max-w-6xl">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: '-80px' }}
            transition={{ duration: 0.8 }}
            className="text-center"
          >
            <p className="font-sans text-xs uppercase tracking-[0.4em] text-gold-300/75">
              Card Collections
            </p>
            <h2 className="mt-4 font-display text-3xl text-ivory-50 sm:text-5xl">
              Choose the story you want to tell
            </h2>
            <OrnateDivider className="mt-6" />
            <p className="mx-auto mt-5 max-w-xl font-serif text-lg text-ivory-300/70">
              Select an occasion below to preview templates, personalize calligraphy in real time,
              and download your video card.
            </p>
          </motion.div>

          {/* Primary Card Categories */}
          <div className="mt-14 grid gap-8 lg:grid-cols-2">
            {/* Wedding Cards */}
            <motion.button
              type="button"
              onClick={onSelectWedding}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: '-60px' }}
              transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
              whileHover={{ y: -6 }}
              className="ornate-border group relative overflow-hidden bg-gradient-to-b from-ink-800/80 to-ink-900/90 p-8 text-left shadow-glow transition-all duration-500 hover:border-gold-300/60 hover:shadow-glow-lg sm:p-10"
            >
              <div className="pointer-events-none absolute -right-14 -top-14 h-56 w-56 rounded-full bg-maroon-500/25 blur-3xl transition-opacity duration-500 group-hover:bg-gold-400/20" />
              <div className="pointer-events-none absolute -bottom-8 -right-6 opacity-[0.07] transition-opacity duration-500 group-hover:opacity-[0.14]">
                <Motif motif="floral" className="h-44 w-44" color="#d4af37" />
              </div>

              <div className="relative">
                <div className="flex items-center justify-between">
                  <div className="flex h-14 w-14 items-center justify-center rounded-full border border-gold-400/40 bg-gold-400/10">
                    <Motif motif="floral" className="h-8 w-8" color="#ecc45a" />
                  </div>
                  <span className="rounded-full border border-gold-400/30 bg-gold-400/10 px-3 py-1 font-sans text-[10px] uppercase tracking-[0.25em] text-gold-200">
                    5 Ceremonies
                  </span>
                </div>

                <p className="mt-7 font-sans text-xs uppercase tracking-[0.3em] text-gold-300/80">
                  Royal Indian Celebrations
                </p>
                <h3 className="mt-2 font-display text-3xl text-ivory-50 sm:text-4xl">
                  Wedding Cards
                </h3>
                <p className="mt-4 max-w-md font-serif text-base leading-relaxed text-ivory-300/75">
                  Craft invitations for Haldi, Sangeet, Mehandi, Baraat & Reception. Answer a quick
                  ceremony questionnaire and see every template personalized automatically.
                </p>

                <div className="mt-6 flex flex-wrap gap-2">
                  {['Haldi', 'Sangeet', 'Mehandi', 'Baraat', 'Reception'].map((tag) => (
                    <span
                      key={tag}
                      className="rounded-full border border-ivory-100/10 bg-ink-900/60 px-3 py-1 font-sans text-[11px] text-ivory-200/80"
                    >
                      {tag}
                    </span>
                  ))}
                </div>

                <div className="mt-8 inline-flex items-center gap-2 font-sans text-sm font-medium text-gold-200 transition-colors group-hover:text-gold-100">
                  <span>Explore Wedding Cards</span>
                  <ArrowRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1.5" />
                </div>
              </div>
            </motion.button>

            {/* Birthday Cards */}
            <motion.button
              type="button"
              onClick={onSelectBirthday}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: '-60px' }}
              transition={{ duration: 0.7, delay: 0.12, ease: [0.22, 1, 0.36, 1] }}
              whileHover={{ y: -6 }}
              className="ornate-border group relative overflow-hidden bg-gradient-to-b from-ink-800/80 to-ink-900/90 p-8 text-left shadow-glow transition-all duration-500 hover:border-gold-300/60 hover:shadow-glow-lg sm:p-10"
            >
              <div className="pointer-events-none absolute -right-14 -top-14 h-56 w-56 rounded-full bg-gold-400/20 blur-3xl transition-opacity duration-500 group-hover:bg-gold-300/30" />
              <div className="pointer-events-none absolute -bottom-8 -right-6 opacity-[0.07] transition-opacity duration-500 group-hover:opacity-[0.14]">
                <Motif motif="cake" className="h-44 w-44" color="#f59e0b" />
              </div>

              <div className="relative">
                <div className="flex items-center justify-between">
                  <div className="flex h-14 w-14 items-center justify-center rounded-full border border-amber-400/40 bg-amber-400/10">
                    <Motif motif="cake" className="h-8 w-8" color="#fde68a" />
                  </div>
                  <span className="rounded-full border border-amber-300/30 bg-amber-400/10 px-3 py-1 font-sans text-[10px] uppercase tracking-[0.25em] text-amber-200">
                    Name &amp; Face Photo
                  </span>
                </div>

                <p className="mt-7 font-sans text-xs uppercase tracking-[0.3em] text-amber-300/80">
                  Milestones &amp; Wishes
                </p>
                <h3 className="mt-2 font-display text-3xl text-ivory-50 sm:text-4xl">
                  Birthday Cards
                </h3>
                <p className="mt-4 max-w-md font-serif text-base leading-relaxed text-ivory-300/75">
                  Celebrate your loved ones with shimmering golden scrolls, 24K calligraphy, and
                  optional circular face portraits. Quick 2-step setup, preview, and download.
                </p>

                <div className="mt-6 flex flex-wrap gap-2">
                  {['Name & Face Crop', 'Royal Scrolls', '24K Calligraphy', 'Instant Preview'].map(
                    (tag) => (
                      <span
                        key={tag}
                        className="rounded-full border border-ivory-100/10 bg-ink-900/60 px-3 py-1 font-sans text-[11px] text-ivory-200/80"
                      >
                        {tag}
                      </span>
                    )
                  )}
                </div>

                <div className="mt-8 inline-flex items-center gap-2 font-sans text-sm font-medium text-amber-200 transition-colors group-hover:text-amber-100">
                  <span>Explore Birthday Cards</span>
                  <ArrowRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1.5" />
                </div>
              </div>
            </motion.button>
          </div>

          {/* Expanding Future Categories */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: '-40px' }}
            transition={{ duration: 0.7, delay: 0.15 }}
            className="mt-10 grid gap-4 sm:grid-cols-3"
          >
            {EXPANDING_OCCASIONS.map((item) => (
              <div
                key={item.title}
                className="flex items-center justify-between rounded-2xl border border-ivory-100/10 bg-ink-800/40 px-5 py-4 backdrop-blur-sm"
              >
                <div className="flex items-center gap-3.5">
                  <div className="flex h-10 w-10 items-center justify-center rounded-full border border-gold-400/20 bg-ink-900/70 text-gold-300/70">
                    <item.icon className="h-4 w-4" />
                  </div>
                  <div>
                    <h4 className="font-display text-base text-ivory-100">{item.title}</h4>
                    <p className="font-serif text-xs text-ivory-300/55">{item.subtitle}</p>
                  </div>
                </div>
                <span className="rounded-full border border-ivory-100/10 px-2.5 py-0.5 font-sans text-[9px] uppercase tracking-[0.2em] text-ivory-300/50">
                  Soon
                </span>
              </div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* HOW IT WORKS */}
      <section id="how-it-works" className="relative px-6 py-20 sm:py-28">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-80px' }}
          transition={{ duration: 0.8 }}
          className="mx-auto max-w-5xl"
        >
          <OrnateDivider className="mb-10" />
          <h2 className="text-center font-display text-3xl text-ivory-50 sm:text-4xl">
            Three steps to your video card
          </h2>
          <p className="mx-auto mt-4 max-w-md text-center font-serif text-ivory-300/70">
            No editing software, no complicated timelines. Just your celebration, crafted in motion.
          </p>

          <div className="mt-16 grid gap-10 md:grid-cols-3">
            {STEPS.map((s, i) => (
              <motion.div
                key={s.title}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: '-60px' }}
                transition={{ duration: 0.7, delay: i * 0.16, ease: [0.22, 1, 0.36, 1] }}
                className="group relative flex flex-col items-center text-center"
              >
                <div className="relative mb-6 flex h-20 w-20 items-center justify-center rounded-full border border-gold-400/30 bg-ink-800/60 shadow-glow transition-all duration-500 group-hover:border-gold-300/60 group-hover:shadow-glow-lg">
                  <s.icon className="h-7 w-7 text-gold-300" strokeWidth={1.4} />
                  <span className="absolute -right-2 -top-2 flex h-6 w-6 items-center justify-center rounded-full bg-gold-400 font-sans text-xs font-semibold text-ink-900">
                    {i + 1}
                  </span>
                </div>
                <h3 className="font-display text-xl text-ivory-50">{s.title}</h3>
                <p className="mt-3 max-w-xs font-serif text-ivory-300/70">{s.body}</p>
              </motion.div>
            ))}
          </div>

          <motion.div
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6, delay: 0.3 }}
            className="mt-16 flex flex-col items-center justify-center gap-4 sm:flex-row"
          >
            <button onClick={onSelectWedding} className="btn-gold group">
              Start Wedding Card
              <ArrowRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1" />
            </button>
            <button onClick={onSelectBirthday} className="btn-ghost group">
              Start Birthday Card
              <ArrowRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1" />
            </button>
          </motion.div>
        </motion.div>
      </section>
    </div>
  );
}
