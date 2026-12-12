import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Menu, Sparkles, X, Heart, Cake } from 'lucide-react';

export type NavSection = 'home' | 'wedding' | 'birthday';

interface NavbarProps {
  activeSection: NavSection;
  onNavigateHome: () => void;
  onNavigateWedding: () => void;
  onNavigateBirthday: () => void;
  onNavigateHowItWorks: () => void;
}

export default function Navbar({
  activeSection,
  onNavigateHome,
  onNavigateWedding,
  onNavigateBirthday,
  onNavigateHowItWorks,
}: NavbarProps) {
  const [mobileOpen, setMobileOpen] = useState(false);

  const navItems: {
    id: string;
    label: string;
    active: boolean;
    onClick: () => void;
  }[] = [
    {
      id: 'home',
      label: 'Home',
      active: activeSection === 'home',
      onClick: onNavigateHome,
    },
    {
      id: 'wedding',
      label: 'Wedding Cards',
      active: activeSection === 'wedding',
      onClick: onNavigateWedding,
    },
    {
      id: 'birthday',
      label: 'Birthday Cards',
      active: activeSection === 'birthday',
      onClick: onNavigateBirthday,
    },
    {
      id: 'how-it-works',
      label: 'How It Works',
      active: false,
      onClick: onNavigateHowItWorks,
    },
  ];

  const handleMobileAction = (action: () => void) => {
    setMobileOpen(false);
    action();
  };

  return (
    <header className="fixed inset-x-0 top-0 z-40 border-b border-gold-400/15 bg-ink-900/75 backdrop-blur-xl">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-5 sm:h-20 sm:px-8">
        {/* Brand */}
        <button
          onClick={onNavigateHome}
          className="group flex items-center gap-2.5 text-left focus:outline-none"
        >
          <span className="flex h-9 w-9 items-center justify-center rounded-full border border-gold-400/40 bg-ink-800/80 shadow-glow transition-transform duration-300 group-hover:scale-105 group-hover:border-gold-300">
            <Sparkles className="h-4 w-4 text-gold-300" />
          </span>
          <span className="flex flex-col leading-none">
            <span className="font-display text-lg tracking-wide text-ivory-50 sm:text-xl">
              Card<span className="text-gradient-gold">Bharat</span>
            </span>
            <span className="mt-0.5 hidden font-sans text-[9px] uppercase tracking-[0.3em] text-gold-300/60 sm:block">
              कार्डभारत · Video Cards
            </span>
          </span>
        </button>

        {/* Desktop Nav */}
        <nav className="hidden items-center gap-8 md:flex" aria-label="Primary navigation">
          {navItems.map((item) => (
            <button
              key={item.id}
              onClick={item.onClick}
              className={`relative py-2 font-sans text-xs uppercase tracking-[0.22em] transition-colors duration-300 ${
                item.active ? 'text-gold-200' : 'text-ivory-300/70 hover:text-ivory-50'
              }`}
            >
              {item.label}
              {item.active && (
                <motion.span
                  layoutId="navbar-active-indicator"
                  transition={{ type: 'spring', stiffness: 380, damping: 32 }}
                  className="absolute inset-x-0 -bottom-0.5 h-0.5 rounded-full bg-gradient-to-r from-gold-300 via-gold-400 to-gold-200"
                />
              )}
            </button>
          ))}
        </nav>

        {/* Quick Action Buttons (Desktop) */}
        <div className="hidden items-center gap-3 md:flex">
          <button
            onClick={onNavigateBirthday}
            className={`inline-flex items-center gap-1.5 rounded-full border px-4 py-2 font-sans text-xs tracking-wide transition-all duration-300 ${
              activeSection === 'birthday'
                ? 'border-gold-300 bg-gold-400/15 text-gold-100'
                : 'border-gold-400/30 text-ivory-200 hover:border-gold-300/70 hover:bg-gold-400/10 hover:text-gold-100'
            }`}
          >
            <Cake className="h-3.5 w-3.5 text-gold-300" />
            Bday Cards
          </button>
          <button
            onClick={onNavigateWedding}
            className="btn-gold !px-5 !py-2.5 !text-xs"
          >
            <Heart className="h-3.5 w-3.5" />
            Wedding Cards
          </button>
        </div>

        {/* Mobile Menu Trigger */}
        <button
          onClick={() => setMobileOpen((open) => !open)}
          aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
          className="flex h-10 w-10 items-center justify-center rounded-full border border-gold-400/30 bg-ink-800/70 text-ivory-100 transition-colors hover:border-gold-300 md:hidden"
        >
          {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {/* Mobile Drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.25 }}
            className="overflow-hidden border-t border-gold-400/15 bg-ink-900/95 backdrop-blur-xl md:hidden"
          >
            <div className="flex flex-col gap-2 px-5 py-5">
              {navItems.map((item) => (
                <button
                  key={item.id}
                  onClick={() => handleMobileAction(item.onClick)}
                  className={`flex items-center justify-between rounded-xl px-4 py-3 text-left font-sans text-xs uppercase tracking-[0.22em] transition-colors ${
                    item.active
                      ? 'border border-gold-400/40 bg-gold-400/10 text-gold-200'
                      : 'text-ivory-200/80 hover:bg-ivory-100/5 hover:text-ivory-50'
                  }`}
                >
                  <span>{item.label}</span>
                  {item.active && <span className="h-1.5 w-1.5 rounded-full bg-gold-300" />}
                </button>
              ))}
              <div className="mt-3 grid grid-cols-2 gap-3 border-t border-ivory-100/10 pt-4">
                <button
                  onClick={() => handleMobileAction(onNavigateBirthday)}
                  className="btn-ghost !px-3 !py-2.5 !text-xs"
                >
                  <Cake className="h-3.5 w-3.5" />
                  Bday Cards
                </button>
                <button
                  onClick={() => handleMobileAction(onNavigateWedding)}
                  className="btn-gold !px-3 !py-2.5 !text-xs"
                >
                  <Heart className="h-3.5 w-3.5" />
                  Wedding Cards
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
