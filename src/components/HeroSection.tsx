import { useEffect, useRef, useState, type MouseEvent as ReactMouseEvent } from 'react';
import { motion, useMotionValue, useSpring } from 'framer-motion';
import { ArrowRight, ArrowUpRight, Check, Copy, RotateCcw, Volume2, VolumeX } from 'lucide-react';
import {
  ACHIEVEMENTS,
  BUNDLE_META,
  PROJECTS,
  TOTAL_LIVE_DEPLOYMENTS,
} from '../data/profile';
import { usePortfolioSettings } from '../context/PortfolioSettingsContext';
import type { PortfolioTab } from './Navbar';

interface HeroSectionProps {
  onNavigateTab: (tab: PortfolioTab) => void;
}

const INTRO_VIDEO_SRC = '/assets/aistudio/Untitled_video__2__7cf84265.mp4';

export default function HeroSection({ onNavigateTab }: HeroSectionProps) {
  const { profile, theme } = usePortfolioSettings();
  const [copied, setCopied] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [needsSoundClick, setNeedsSoundClick] = useState(false);
  const videoRef = useRef<HTMLVideoElement | null>(null);

  // Subtle floating 3D parallax so the avatar lifts gently on the slide
  const rawRotateX = useMotionValue(0);
  const rawRotateY = useMotionValue(0);
  const rotateX = useSpring(rawRotateX, { stiffness: 180, damping: 24, mass: 0.5 });
  const rotateY = useSpring(rawRotateY, { stiffness: 180, damping: 24, mass: 0.5 });

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    let cancelled = false;

    const startPlayback = async () => {
      try {
        video.muted = false;
        video.volume = 1;
        await video.play();
        if (!cancelled) {
          setIsMuted(false);
          setNeedsSoundClick(false);
        }
      } catch {
        if (cancelled) return;
        try {
          video.muted = true;
          await video.play();
          if (!cancelled) {
            setIsMuted(true);
            setNeedsSoundClick(true);
          }
        } catch {
          if (!cancelled) {
            setIsMuted(true);
            setNeedsSoundClick(true);
          }
        }
      }
    };

    void startPlayback();

    return () => {
      cancelled = true;
    };
  }, []);

  const handleToggleSound = async () => {
    const video = videoRef.current;
    if (!video) return;
    const nextMuted = !video.muted;
    video.muted = nextMuted;
    setIsMuted(nextMuted);
    setNeedsSoundClick(false);
    if (video.paused) {
      try {
        await video.play();
      } catch {
        // Ignore
      }
    }
  };

  const handleReplay = async () => {
    const video = videoRef.current;
    if (!video) return;
    video.currentTime = 0;
    video.muted = false;
    setIsMuted(false);
    setNeedsSoundClick(false);
    try {
      await video.play();
    } catch {
      video.muted = true;
      setIsMuted(true);
      await video.play().catch(() => {});
    }
  };

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(profile.email);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };

  const handleParallaxMove = (e: ReactMouseEvent<HTMLElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const nx = (e.clientX - rect.left) / rect.width - 0.5;
    const ny = (e.clientY - rect.top) / rect.height - 0.5;
    rawRotateY.set(nx * 6.5);
    rawRotateX.set(-ny * 5);
  };

  const handleParallaxLeave = () => {
    rawRotateX.set(0);
    rawRotateY.set(0);
  };

  const isLight = theme === 'light';

  return (
    <section
      onMouseMove={handleParallaxMove}
      onMouseLeave={handleParallaxLeave}
      className="relative flex min-h-[calc(100vh-64px)] w-full flex-col justify-between overflow-x-clip px-5 pt-6 pb-5 sm:px-8 lg:px-10"
      style={{ backgroundColor: isLight ? '#FAF7F9' : 'var(--bg)' }}
    >
      <div className="mx-auto flex w-full max-w-[1160px] flex-1 items-center">
        <div className="grid w-full grid-cols-1 items-center gap-10 py-2 lg:grid-cols-12 lg:gap-6">
          {/* Left: Crisp editorial hierarchy directly on seamless studio canvas */}
          <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.46, ease: [0.16, 1, 0.3, 1] }}
            className="min-w-0 lg:col-span-6"
          >
            <div className="mb-4 flex items-center gap-2.5">
              <span
                className="h-px w-7 shrink-0"
                style={{ backgroundColor: 'var(--accent)' }}
                aria-hidden="true"
              />
              <p
                className="font-mono-tech text-[10.5px] font-medium tracking-[0.15em] uppercase"
                style={{ color: 'var(--accent)' }}
              >
                {profile.discipline}
              </p>
            </div>

            <h1
              className="text-[2.25rem] leading-[1.06] font-semibold tracking-[-0.036em] sm:text-[3rem] lg:text-[3.4rem]"
              style={{ color: 'var(--ink)' }}
            >
              Hi, I&apos;m {profile.name}.
              <br />
              Building <span className="gold-word font-normal text-[1.1em]">systems</span> that ship.
            </h1>

            <p
              className="mt-5 max-w-[46ch] text-[14.5px] leading-[1.72]"
              style={{ color: 'var(--ink-secondary)' }}
            >
              {profile.summary}
            </p>

            <p
              className="mt-3 font-mono-tech text-[11px] tracking-[0.03em]"
              style={{ color: 'var(--ink-muted)' }}
            >
              {profile.role} · {BUNDLE_META.totalRepositories} repos · {TOTAL_LIVE_DEPLOYMENTS} live deployments
            </p>

            <div className="mt-7 flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                onClick={() => onNavigateTab('projects')}
                className="inline-flex h-10 items-center gap-2 rounded-full px-5 text-[13px] font-medium transition-opacity duration-150 cursor-pointer hover:opacity-90"
                style={{ backgroundColor: 'var(--ink)', color: 'var(--bg)' }}
              >
                Explore {PROJECTS.length} Projects
                <ArrowRight className="h-4 w-4" />
              </button>

              <button
                type="button"
                onClick={() => onNavigateTab('live')}
                className="inline-flex h-10 items-center gap-1.5 rounded-full border px-4 text-[13px] font-medium cursor-pointer transition-colors hover:border-[var(--accent)] hover:text-[var(--accent)]"
                style={{ borderColor: 'var(--border)', color: 'var(--ink)' }}
              >
                Live Sites ({TOTAL_LIVE_DEPLOYMENTS})
              </button>

              <a
                href={profile.githubUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex h-10 items-center gap-1 rounded-full px-3 text-[12.5px] font-medium transition-colors hover:text-[var(--accent)]"
                style={{ color: 'var(--ink-secondary)' }}
              >
                GitHub
                <ArrowUpRight className="h-3.5 w-3.5" />
              </a>

              <button
                type="button"
                onClick={handleCopyEmail}
                className="editorial-link ml-0.5 cursor-pointer text-[12.5px] font-medium"
              >
                {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
                {copied ? 'Copied' : profile.email}
              </button>
            </div>

            {/* Anchored architectural metrics rail */}
            <div
              className="mt-9 grid max-w-[460px] grid-cols-4 border-t pt-5"
              style={{ borderColor: 'var(--border)' }}
            >
              {ACHIEVEMENTS.map((item, idx) => {
                const val =
                  item.label === 'Current CGPA'
                    ? profile.cgpa
                    : item.decimals
                      ? item.value.toFixed(item.decimals)
                      : String(item.value);
                return (
                  <div
                    key={item.label}
                    className={idx > 0 ? 'border-l pl-3.5 sm:pl-4' : 'pr-3'}
                    style={idx > 0 ? { borderColor: 'var(--border)' } : undefined}
                  >
                    <span
                      className="block text-[1.55rem] leading-none font-semibold tracking-[-0.03em] tabular-nums"
                      style={{ color: 'var(--ink)' }}
                    >
                      {val}
                    </span>
                    <span
                      className="mt-1.5 block text-[10.5px] leading-tight"
                      style={{ color: 'var(--ink-muted)' }}
                    >
                      {item.label}
                    </span>
                  </div>
                );
              })}
            </div>
          </motion.div>

          {/* Right: Background-free 3D avatar cutout floating directly on the slide */}
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 14 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            transition={{ duration: 0.55, delay: 0.05, ease: [0.16, 1, 0.3, 1] }}
            className="flex flex-col items-center justify-center lg:col-span-6"
            style={{ perspective: 1100 }}
          >
            {/* Smooth precision Bezier silhouette path measured directly against the inner 1.07:1 avatar contour */}
            <svg width="0" height="0" className="pointer-events-none absolute" aria-hidden="true">
              <defs>
                <clipPath id="harish-cutout-clip" clipPathUnits="objectBoundingBox">
                  <path
                    d="
                      M 0.46, 0.038
                      C 0.545, 0.038  0.605, 0.08  0.612, 0.16
                      C 0.618, 0.24   0.608, 0.315 0.582, 0.365
                      C 0.576, 0.39   0.60,  0.41  0.665, 0.435
                      C 0.745, 0.46   0.79,  0.485 0.80,  0.545
                      C 0.806, 0.568  0.825, 0.572 0.865, 0.564
                      L 0.996, 0.562
                      C 0.998, 0.62   0.982, 0.745 0.946, 0.868
                      C 0.935, 0.90   0.90,  0.916 0.84,  0.916
                      Q 0.50,  0.934  0.14,  0.916
                      C 0.068, 0.916  0.038, 0.885 0.044, 0.828
                      C 0.055, 0.735  0.075, 0.655 0.072, 0.575
                      C 0.07,  0.508  0.095, 0.478 0.155, 0.452
                      C 0.23,  0.422  0.305, 0.408 0.345, 0.382
                      C 0.362, 0.362  0.33,  0.32  0.32,  0.248
                      C 0.31,  0.155  0.365, 0.038 0.46,  0.038
                      Z
                    "
                  />
                </clipPath>
              </defs>
            </svg>

            {/* Outer 3D motion wrapper: seamless on exact #FAF7F9 slide in light mode (no black halo around cutout) */}
            <div className="relative flex flex-col items-center">
              {/* Quiet grounded floor shadow solely beneath the bottom base so the avatar lifts naturally without edging the head/shoulders */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute bottom-3 left-1/2 h-6 w-[62%] -translate-x-1/2 rounded-full blur-2xl"
                style={{
                  background: isLight
                    ? 'radial-gradient(ellipse at center, rgba(15, 23, 42, 0.14) 0%, transparent 72%)'
                    : 'radial-gradient(ellipse at center, rgba(0, 0, 0, 0.6) 0%, transparent 74%)',
                }}
              />

              <motion.div
                animate={{ y: [0, -6, 0] }}
                transition={{ duration: 5.2, repeat: Infinity, ease: 'easeInOut' }}
                style={{
                  rotateX,
                  rotateY,
                  filter: isLight
                    ? undefined
                    : 'drop-shadow(0 30px 44px rgba(0, 0, 0, 0.78)) drop-shadow(0 0 26px rgba(210, 178, 112, 0.2))',
                }}
                className="relative z-10 flex flex-col items-center will-change-transform"
              >
                {/* True DAR-corrected inner portrait ratio (1.07:1) clipped smoothly to Harish, chair & HP laptop */}
                <div
                  className="relative overflow-hidden"
                  style={{
                    width: 'clamp(285px, 42vw, 470px)',
                    aspectRatio: '1.07 / 1',
                    clipPath: 'url(#harish-cutout-clip)',
                    WebkitClipPath: 'url(#harish-cutout-clip)',
                  }}
                >
                  <video
                    ref={videoRef}
                    src={INTRO_VIDEO_SRC}
                    playsInline
                    autoPlay
                    loop
                    preload="auto"
                    onClick={handleToggleSound}
                    className="block h-full w-full cursor-pointer object-cover object-[50%_40%] border-0 outline-none select-none"
                    aria-label="Harish introduction video"
                  />
                </div>
              </motion.div>
            </div>

            {/* Unified Apple-glass playback dock */}
            <div className="apple-dock mt-3 inline-flex items-center gap-1 rounded-full p-1">
              <button
                type="button"
                onClick={handleToggleSound}
                className="inline-flex h-8 items-center gap-2 rounded-full px-3.5 text-[11.5px] font-medium cursor-pointer transition-colors hover:text-[var(--accent)]"
                style={{
                  backgroundColor: needsSoundClick ? 'var(--accent-soft)' : 'transparent',
                  color: needsSoundClick ? 'var(--accent)' : 'var(--ink)',
                }}
                aria-label={isMuted ? 'Unmute video' : 'Mute video'}
              >
                {!isMuted && (
                  <span
                    className="h-1.5 w-1.5 rounded-full"
                    style={{ backgroundColor: 'var(--accent)' }}
                    aria-hidden="true"
                  />
                )}
                {isMuted ? <VolumeX className="h-3.5 w-3.5" /> : <Volume2 className="h-3.5 w-3.5" />}
                <span>{isMuted ? 'Play with sound' : 'Sound on'}</span>
              </button>

              <span
                className="h-4 w-px"
                style={{ backgroundColor: 'var(--border)' }}
                aria-hidden="true"
              />

              <button
                type="button"
                onClick={handleReplay}
                className="inline-flex h-8 items-center gap-1.5 rounded-full px-3 text-[11.5px] font-medium cursor-pointer transition-colors hover:text-[var(--accent)]"
                style={{ color: 'var(--ink-secondary)' }}
                aria-label="Replay video"
              >
                <RotateCcw className="h-3 w-3" />
                <span>Replay</span>
              </button>
            </div>
          </motion.div>
        </div>
      </div>

      {/* Quiet architectural bottom index anchoring the full Overview viewport */}
      <footer
        className="mx-auto mt-6 flex w-full max-w-[1160px] flex-wrap items-center justify-between gap-4 border-t pt-4"
        style={{ borderColor: 'var(--border)' }}
      >
        <p className="font-mono-tech text-[10.5px] tracking-[0.06em] uppercase" style={{ color: 'var(--ink-muted)' }}>
          {BUNDLE_META.totalRepositories} repositories · {BUNDLE_META.totalCodeFilesIncluded.toLocaleString()} indexed files
        </p>

        <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-[12px] font-medium">
          {(
            [
              { tab: 'projects', label: 'Project Catalog' },
              { tab: 'live', label: 'Deployments' },
              { tab: 'credentials', label: 'Credentials & Skills' },
              { tab: 'ask', label: 'Ask' },
            ] as { tab: PortfolioTab; label: string }[]
          ).map((item) => (
            <button
              key={item.tab}
              type="button"
              onClick={() => onNavigateTab(item.tab)}
              className="inline-flex items-center gap-1 cursor-pointer transition-colors hover:text-[var(--accent)]"
              style={{ color: 'var(--ink-secondary)' }}
            >
              {item.label}
              <ArrowUpRight className="h-3 w-3 opacity-60" />
            </button>
          ))}
        </div>
      </footer>
    </section>
  );
}
