import { useCallback, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import ParticleBackground from '@/components/ParticleBackground';
import Navbar, { type NavSection } from '@/components/Navbar';
import Hero from '@/screens/Hero';
import EventSelection from '@/screens/wedding/EventSelection';
import DetailIntake from '@/screens/wedding/DetailIntake';
import BirthdayIntake from '@/screens/birthday/BirthdayIntake';
import TemplateMarketplace from '@/screens/TemplateMarketplace';
import TemplateEditor from '@/screens/TemplateEditor';
import { EVENTS, type EventKey, type InvitationDetails, type Screen } from '@/data/events';

const EMPTY_DETAILS: InvitationDetails = {
  brideName: '',
  groomName: '',
  venue: '',
  address: '',
  eventDateTime: '',
  personName: '',
  photo: '',
};

const screenTransition = {
  initial: { opacity: 0, y: 20, filter: 'blur(6px)' },
  animate: { opacity: 1, y: 0, filter: 'blur(0px)' },
  exit: { opacity: 0, y: -20, filter: 'blur(6px)' },
  transition: { duration: 0.55, ease: [0.22, 1, 0.36, 1] as const },
};

export default function App() {
  const [screen, setScreen] = useState<Screen>('landing');
  const [eventKey, setEventKey] = useState<EventKey | null>(null);
  const [details, setDetails] = useState<InvitationDetails | null>(null);
  const [birthdayName, setBirthdayName] = useState('');
  const [templateSlug, setTemplateSlug] = useState<string | null>(null);

  const event = eventKey ? EVENTS[eventKey] : null;

  const activeSection: NavSection =
    screen === 'landing'
      ? 'home'
      : screen === 'birthday-details' ||
        screen === 'birthday' ||
        (screen === 'editor' && eventKey === 'birthday')
      ? 'birthday'
      : 'wedding';

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const goHome = useCallback(() => {
    setScreen('landing');
    scrollToTop();
  }, []);

  const goWedding = useCallback(() => {
    setTemplateSlug(null);
    setDetails(null);
    setEventKey(null);
    setScreen('events');
    scrollToTop();
  }, []);

  const goBirthday = useCallback(() => {
    setTemplateSlug(null);
    setEventKey('birthday');
    setScreen('birthday-details');
    scrollToTop();
  }, []);

  const goHowItWorks = useCallback(() => {
    if (screen !== 'landing') {
      setScreen('landing');
      window.setTimeout(() => {
        document.getElementById('how-it-works')?.scrollIntoView({ behavior: 'smooth' });
      }, 450);
    } else {
      document.getElementById('how-it-works')?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [screen]);

  const selectEvent = useCallback((key: EventKey) => {
    setEventKey(key);
    setDetails(null);
    setScreen('details');
    scrollToTop();
  }, []);

  const submitWeddingDetails = useCallback((value: InvitationDetails) => {
    setDetails(value);
    setScreen('templates');
    scrollToTop();
  }, []);

  const submitBirthdayDetails = useCallback((value: InvitationDetails) => {
    setDetails(value);
    setBirthdayName(value.personName ?? '');
    setScreen('birthday');
    scrollToTop();
  }, []);

  const handleBirthdayNameChange = useCallback((name: string) => {
    setBirthdayName(name);
    setDetails((prev) => ({ ...(prev ?? EMPTY_DETAILS), personName: name }));
  }, []);

  const handleBirthdayPhotoChange = useCallback((photo: string) => {
    setDetails((prev) => ({ ...(prev ?? EMPTY_DETAILS), personName: birthdayName, photo }));
  }, [birthdayName]);

  const handleBirthdayPhotosChange = useCallback((photos: string[]) => {
    setDetails((prev) => ({ ...(prev ?? EMPTY_DETAILS), personName: birthdayName, photos }));
  }, [birthdayName]);

  const resetWedding = useCallback(() => {
    setTemplateSlug(null);
    setDetails(null);
    setEventKey(null);
    setScreen('events');
    scrollToTop();
  }, []);

  return (
    <div className="relative min-h-[100svh] overflow-x-hidden">
      <ParticleBackground density={20} />

      <Navbar
        activeSection={activeSection}
        onNavigateHome={goHome}
        onNavigateWedding={goWedding}
        onNavigateBirthday={goBirthday}
        onNavigateHowItWorks={goHowItWorks}
      />

      <main className="relative z-10">
        <AnimatePresence mode="wait">
          {screen === 'landing' && (
            <motion.div key="landing" {...screenTransition}>
              <Hero onSelectWedding={goWedding} onSelectBirthday={goBirthday} />
            </motion.div>
          )}

          {screen === 'events' && (
            <motion.div key="events" {...screenTransition}>
              <EventSelection onSelect={selectEvent} onBack={goHome} />
            </motion.div>
          )}

          {screen === 'details' && event && (
            <motion.div key="details" {...screenTransition}>
              <DetailIntake
                event={event}
                onSubmit={submitWeddingDetails}
                onBack={() => {
                  setEventKey(null);
                  setScreen('events');
                }}
              />
            </motion.div>
          )}

          {screen === 'templates' && details && (
            <motion.div key="templates" {...screenTransition}>
              <TemplateMarketplace
                details={details}
                eventKey={eventKey}
                onSelect={(slug) => {
                  setTemplateSlug(slug);
                  setScreen('editor');
                  scrollToTop();
                }}
                onBack={() => setScreen('details')}
              />
            </motion.div>
          )}

          {screen === 'birthday-details' && (
            <motion.div key="birthday-details" {...screenTransition}>
              <BirthdayIntake
                initialDetails={eventKey === 'birthday' ? details : null}
                onSubmit={submitBirthdayDetails}
                onBack={goHome}
              />
            </motion.div>
          )}

          {screen === 'birthday' && (
            <motion.div key="birthday" {...screenTransition}>
              <TemplateMarketplace
                details={details ?? { ...EMPTY_DETAILS, personName: birthdayName }}
                eventKey="birthday"
                birthdayName={birthdayName}
                onBirthdayNameChange={handleBirthdayNameChange}
                onBirthdayPhotoChange={handleBirthdayPhotoChange}
                onBirthdayPhotosChange={handleBirthdayPhotosChange}
                onSelect={(slug) => {
                  setDetails((prev) => ({
                    ...(prev ?? EMPTY_DETAILS),
                    personName: birthdayName,
                  }));
                  setTemplateSlug(slug);
                  setScreen('editor');
                  scrollToTop();
                }}
                onBack={() => setScreen('birthday-details')}
              />
            </motion.div>
          )}

          {screen === 'editor' && details && templateSlug && (
            <motion.div key="editor" {...screenTransition}>
              <TemplateEditor
                slug={templateSlug}
                details={details}
                onBack={() =>
                  setScreen(eventKey === 'birthday' ? 'birthday' : 'templates')
                }
                onEditAnother={eventKey === 'birthday' ? goBirthday : resetWedding}
              />
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      <Footer
        onHome={goHome}
        onWedding={goWedding}
        onBirthday={goBirthday}
      />
    </div>
  );
}

function Footer({
  onHome,
  onWedding,
  onBirthday,
}: {
  onHome: () => void;
  onWedding: () => void;
  onBirthday: () => void;
}) {
  return (
    <footer className="relative z-10 border-t border-gold-400/10 px-6 py-8">
      <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-4 text-center sm:flex-row sm:text-left">
        <p className="font-sans text-xs text-ivory-300/45">
          CardBharat — cinematic wedding &amp; celebration video cards · crafted with light
        </p>
        <div className="flex items-center gap-6 font-sans text-xs text-ivory-300/50">
          <button onClick={onHome} className="transition-colors hover:text-gold-200">
            Home
          </button>
          <button onClick={onWedding} className="transition-colors hover:text-gold-200">
            Wedding Cards
          </button>
          <button onClick={onBirthday} className="transition-colors hover:text-gold-200">
            Birthday Cards
          </button>
        </div>
      </div>
    </footer>
  );
}
