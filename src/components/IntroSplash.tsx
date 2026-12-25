import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowRight } from 'lucide-react';

const LOGO_SRC = '/assets/aistudio/WhatsApp_Image_2026-12-25_at_20.49.11_530ac644.jpeg';
const GOLD = '#9A783F';
const INK = '#161412';
const CANVAS_BG = '#FAF9F7';

interface IntroSplashProps {
  onEnter: () => void;
}

export default function IntroSplash({ onEnter }: IntroSplashProps) {
  const [visible, setVisible] = useState(true);

  const handleEnter = () => {
    if (!visible) return;
    // Dispatch synchronously inside the user click gesture so browsers allow unmuted audio immediately
    window.dispatchEvent(new CustomEvent('portfolio:unlock-audio'));
    onEnter();
    setVisible(false);
  };

  useEffect(() => {
    if (!visible) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        window.dispatchEvent(new CustomEvent('portfolio:unlock-audio'));
        onEnter();
        setVisible(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);

    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      document.body.style.overflow = prevOverflow === 'hidden' ? '' : prevOverflow;
    };
  }, [visible, onEnter]);

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          key="intro-splash"
          initial={{ opacity: 1 }}
          exit={{ opacity: 0, scale: 1.02 }}
          transition={{ duration: 0.38, ease: [0.22, 1, 0.36, 1] }}
          className="fixed inset-0 z-[100] flex select-none flex-col items-center justify-center px-6"
          style={{ backgroundColor: CANVAS_BG }}
          role="dialog"
          aria-modal="true"
          aria-label="Enter portfolio"
        >
          {/* Subtle ambient radial warmth */}
          <div
            className="pointer-events-none absolute inset-0"
            style={{
              background:
                'radial-gradient(circle at 50% 44%, rgba(255,255,255,0.92) 0%, rgba(250,249,247,0.45) 55%, rgba(235,230,222,0.38) 100%)',
            }}
          />

          <div className="relative flex flex-col items-center">
            {/* Artwork frame with slow golden halo ring */}
            <div className="relative flex h-[220px] w-[220px] items-center justify-center sm:h-[260px] sm:w-[260px]">
              <svg
                className="pointer-events-none absolute inset-0 h-full w-full -rotate-90"
                viewBox="0 0 260 260"
                fill="none"
                aria-hidden="true"
              >
                <circle
                  cx="130"
                  cy="130"
                  r="122"
                  stroke="rgba(154,120,63,0.16)"
                  strokeWidth="1"
                />
                <motion.circle
                  cx="130"
                  cy="130"
                  r="122"
                  stroke={GOLD}
                  strokeWidth="1.25"
                  strokeLinecap="round"
                  initial={{ pathLength: 0, opacity: 0.35 }}
                  animate={{ pathLength: 1, opacity: 0.9 }}
                  transition={{ duration: 2.0, ease: [0.22, 1, 0.36, 1] }}
                />
              </svg>

              {/* Softly clipped portrait — trims bottom border line cleanly and blends pure white ground */}
              <motion.div
                initial={{ opacity: 0, scale: 0.92, y: 8 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                transition={{ duration: 0.95, ease: [0.16, 1, 0.3, 1] }}
                className="relative h-[196px] w-[196px] overflow-hidden rounded-full sm:h-[232px] sm:w-[232px]"
                style={{ backgroundColor: CANVAS_BG }}
              >
                <img
                  src={LOGO_SRC}
                  alt="Signature logo"
                  className="h-full w-full object-cover mix-blend-multiply"
                  style={{
                    objectPosition: '50% 38%',
                    transform: 'scale(1.03)',
                    clipPath: 'inset(0 0 4.5% 0)',
                  }}
                />
              </motion.div>
            </div>

            {/* Wordmark, gold hairline & highlighted View Portfolio button */}
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.4, duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
              className="mt-7 flex flex-col items-center gap-4"
            >
              <span
                className="font-mono-tech text-[11px] font-medium uppercase tracking-[0.42em]"
                style={{ color: INK }}
              >
                Harish
              </span>

              <div
                className="h-[1.5px] w-24 overflow-hidden rounded-full"
                style={{ backgroundColor: 'rgba(22,20,18,0.1)' }}
              >
                <motion.div
                  initial={{ scaleX: 0 }}
                  animate={{ scaleX: 1 }}
                  transition={{ duration: 1.8, ease: [0.22, 1, 0.36, 1] }}
                  className="h-full w-full origin-left rounded-full"
                  style={{ backgroundColor: GOLD }}
                />
              </div>

              {/* Highlighted View Portfolio CTA confirming user touch for instant audio playback */}
              <motion.div
                initial={{ opacity: 0, y: 8, scale: 0.96 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                transition={{ delay: 0.85, duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
                className="relative mt-2"
              >
                {/* Soft breathing gold highlight glow behind button */}
                <motion.span
                  aria-hidden="true"
                  animate={{ opacity: [0.35, 0.75, 0.35], scale: [0.98, 1.06, 0.98] }}
                  transition={{ duration: 2.6, repeat: Infinity, ease: 'easeInOut' }}
                  className="pointer-events-none absolute -inset-1 rounded-full blur-md"
                  style={{
                    background:
                      'linear-gradient(90deg, rgba(154,120,63,0.45), rgba(212,178,106,0.58), rgba(154,120,63,0.45))',
                  }}
                />

                <motion.button
                  type="button"
                  onClick={handleEnter}
                  whileHover={{ scale: 1.035 }}
                  whileTap={{ scale: 0.97 }}
                  className="group relative inline-flex h-11 items-center gap-2.5 rounded-full border px-7 text-[13px] font-medium tracking-[0.02em] text-white cursor-pointer"
                  style={{
                    background: `linear-gradient(135deg, ${INK} 0%, #2A241C 100%)`,
                    borderColor: 'rgba(212,178,106,0.55)',
                    boxShadow: '0 10px 26px -8px rgba(22,20,18,0.42), inset 0 1px 0 rgba(255,255,255,0.14)',
                  }}
                >
                  <span>View Portfolio</span>
                  <ArrowRight
                    className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-0.5"
                    style={{ color: '#D4B26A' }}
                  />
                </motion.button>
              </motion.div>
            </motion.div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
