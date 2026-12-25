import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';

const LOGO_SRC = '/assets/aistudio/WhatsApp_Image_2026-12-25_at_20.49.11_530ac644.jpeg';
const HOLD_DURATION_MS = 2850;
const GOLD = '#9A783F';
const INK = '#161412';
const CANVAS_BG = '#FAF9F7';

export default function IntroSplash() {
  const [visible, setVisible] = useState(true);

  const dismissWithAudio = () => {
    window.dispatchEvent(new CustomEvent('portfolio:unlock-audio'));
    setVisible(false);
  };

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setVisible(false);
      window.dispatchEvent(new CustomEvent('portfolio:splash-done'));
    }, HOLD_DURATION_MS);

    return () => {
      window.clearTimeout(timer);
    };
  }, []);

  useEffect(() => {
    if (!visible) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const handleKeyDown = () => {
      window.dispatchEvent(new CustomEvent('portfolio:unlock-audio'));
      setVisible(false);
    };
    window.addEventListener('keydown', handleKeyDown, { once: true });

    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      document.body.style.overflow = prevOverflow === 'hidden' ? '' : prevOverflow;
    };
  }, [visible]);

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          key="intro-splash"
          initial={{ opacity: 1 }}
          exit={{ opacity: 0, scale: 1.02 }}
          transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
          onClick={dismissWithAudio}
          data-sound-control="true"
          className="fixed inset-0 z-[100] flex cursor-pointer select-none flex-col items-center justify-center px-6"
          style={{ backgroundColor: CANVAS_BG }}
          role="presentation"
          aria-label="Opening logo"
        >
          {/* Subtle ambient radial warmth */}
          <div
            className="pointer-events-none absolute inset-0"
            style={{
              background:
                'radial-gradient(circle at 50% 45%, rgba(255,255,255,0.9) 0%, rgba(250,249,247,0.4) 55%, rgba(235,230,222,0.35) 100%)',
            }}
          />

          <div className="relative flex flex-col items-center">
            {/* Artwork frame with slow golden halo ring */}
            <div className="relative flex h-[220px] w-[220px] items-center justify-center sm:h-[260px] sm:w-[260px]">
              {/* Sweeping hairline gold ring */}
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
                  transition={{ duration: 2.4, ease: [0.22, 1, 0.36, 1] }}
                />
              </svg>

              {/* Softly clipped portrait — trims bottom border line cleanly and blends pure white ground */}
              <motion.div
                initial={{ opacity: 0, scale: 0.92, y: 8 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                transition={{ duration: 1.05, ease: [0.16, 1, 0.3, 1] }}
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

            {/* Minimal spaced wordmark & slow progress hairline */}
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.45, duration: 0.75, ease: [0.22, 1, 0.36, 1] }}
              className="mt-7 flex flex-col items-center gap-3.5"
            >
              <span
                className="font-mono-tech text-[11px] font-medium uppercase tracking-[0.42em]"
                style={{ color: INK }}
              >
                Harish
              </span>

              <div
                className="h-[1.5px] w-28 overflow-hidden rounded-full"
                style={{ backgroundColor: 'rgba(22,20,18,0.1)' }}
              >
                <motion.div
                  initial={{ scaleX: 0 }}
                  animate={{ scaleX: 1 }}
                  transition={{ duration: 2.55, ease: [0.22, 1, 0.36, 1] }}
                  className="h-full w-full origin-left rounded-full"
                  style={{ backgroundColor: GOLD }}
                />
              </div>

              <span
                className="font-mono-tech text-[9.5px] uppercase tracking-[0.22em]"
                style={{ color: 'rgba(22,20,18,0.42)' }}
              >
                Tap to enter
              </span>
            </motion.div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
