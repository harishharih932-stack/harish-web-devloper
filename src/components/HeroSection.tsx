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

const INTRO_VIDEO_SRC = '/assets/aistudio/Remove_text_from_video_32928de0_dd4df9b7.mp4';

export default function HeroSection({ onNavigateTab }: HeroSectionProps) {
  const { profile, theme } = usePortfolioSettings();
  const [copied, setCopied] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [needsSoundClick, setNeedsSoundClick] = useState(false);
  const [progress, setProgress] = useState(0);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const userMutedRef = useRef(false);
  const unlockedRef = useRef(false);
  const hasCustomPhoto = Boolean(profile.photoDataUrl);

  // Subtle floating 3D parallax so the avatar lifts gently on the slide
  const rawRotateX = useMotionValue(0);
  const rawRotateY = useMotionValue(0);
  const rotateX = useSpring(rawRotateX, { stiffness: 180, damping: 24, mass: 0.5 });
  const rotateY = useSpring(rawRotateY, { stiffness: 180, damping: 24, mass: 0.5 });

  useEffect(() => {
    if (hasCustomPhoto) return;
    const video = videoRef.current;
    if (!video) return;

    let cancelled = false;

    const cleanupGestureListeners = () => {
      window.removeEventListener('pointerdown', handleUnlockGesture, true);
      window.removeEventListener('touchstart', handleUnlockGesture, true);
      window.removeEventListener('keydown', handleUnlockGesture, true);
    };

    const tryPlayUnmuted = async (restart: boolean) => {
      if (cancelled || userMutedRef.current) return false;
      try {
        if (restart) {
          video.currentTime = 0;
        }
        video.muted = false;
        video.volume = 1;
        await video.play();
        if (!cancelled) {
          unlockedRef.current = true;
          setIsMuted(false);
          setNeedsSoundClick(false);
          cleanupGestureListeners();
        }
        return true;
      } catch {
        return false;
      }
    };

    const handleUnlockGesture = (event?: Event) => {
      if (cancelled || unlockedRef.current || userMutedRef.current) return;
      // Ignore direct clicks on the sound toggle button so it handles its own state
      const target = event?.target as HTMLElement | null;
      if (target?.closest('[data-sound-control="true"]')) return;
      void tryPlayUnmuted(true);
    };

    const handleSplashUnlock = () => {
      if (cancelled || userMutedRef.current) return;
      void tryPlayUnmuted(true);
    };

    const handleSplashDone = () => {
      if (cancelled || userMutedRef.current) return;
      if (unlockedRef.current) {
        video.currentTime = 0;
        void video.play().catch(() => {});
      } else {
        void tryPlayUnmuted(true);
      }
    };

    const startPlayback = async () => {
      const ok = await tryPlayUnmuted(false);
      if (ok || cancelled) return;

      // Browser blocked unmuted autoplay until a user gesture: play silently and unlock on very first interaction
      try {
        video.muted = true;
        await video.play();
      } catch {
        // Ignore if autoplay completely paused
      }
      if (!cancelled) {
        setIsMuted(true);
        setNeedsSoundClick(true);
        window.addEventListener('pointerdown', handleUnlockGesture, true);
        window.addEventListener('touchstart', handleUnlockGesture, true);
        window.addEventListener('keydown', handleUnlockGesture, true);
      }
    };

    window.addEventListener('portfolio:unlock-audio', handleSplashUnlock);
    window.addEventListener('portfolio:splash-done', handleSplashDone);
    void startPlayback();

    return () => {
      cancelled = true;
      cleanupGestureListeners();
      window.removeEventListener('portfolio:unlock-audio', handleSplashUnlock);
      window.removeEventListener('portfolio:splash-done', handleSplashDone);
    };
  }, [hasCustomPhoto]);

  const handleToggleSound = async () => {
    const video = videoRef.current;
    if (!video) return;
    const nextMuted = !video.muted;
    userMutedRef.current = nextMuted;
    video.muted = nextMuted;
    if (!nextMuted) {
      video.volume = 1;
      unlockedRef.current = true;
    }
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
    userMutedRef.current = false;
    video.currentTime = 0;
    video.muted = false;
    video.volume = 1;
    unlockedRef.current = true;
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
      style={{ backgroundColor: isLight ? '#FAF9F7' : 'var(--bg)' }}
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
                      M 0.46, 0.044
                      C 0.538, 0.044  0.592, 0.086  0.598, 0.162
                      C 0.602, 0.236  0.594, 0.306  0.57,  0.354
                      C 0.562, 0.382  0.584, 0.408  0.645, 0.436
                      C 0.722, 0.462  0.768, 0.488  0.778, 0.548
                      C 0.785, 0.572  0.805, 0.578  0.85,  0.574
                      L 0.996, 0.572
                      C 0.996, 0.625  0.98,  0.748  0.945, 0.87
                      C 0.935, 0.902  0.90,  0.916  0.84,  0.916
                      Q 0.50,  0.934  0.14,  0.916
                      C 0.068, 0.916  0.04,  0.885  0.045, 0.828
                      C 0.056, 0.735  0.078, 0.655  0.075, 0.576
                      C 0.073, 0.512  0.098, 0.48   0.158, 0.454
                      C 0.236, 0.424  0.318, 0.408  0.362, 0.38
                      C 0.376, 0.358  0.346, 0.316  0.336, 0.246
                      C 0.328, 0.156  0.372, 0.044  0.46,  0.044
                      Z
                    "
                  />
                </clipPath>
              </defs>
            </svg>

            {/* Outer 3D motion wrapper: custom clean portrait if uploaded in Settings, else seamless video cutout */}
            {hasCustomPhoto ? (
              <div className="relative flex flex-col items-center">
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute -bottom-2 left-1/2 h-8 w-[68%] -translate-x-1/2 rounded-full blur-2xl"
                  style={{
                    background: isLight
                      ? 'radial-gradient(ellipse at center, rgba(15, 23, 42, 0.16) 0%, transparent 74%)'
                      : 'radial-gradient(ellipse at center, rgba(210, 178, 112, 0.22) 0%, transparent 74%)',
                  }}
                />
                <motion.div
                  animate={{ y: [0, -5, 0] }}
                  transition={{ duration: 5.4, repeat: Infinity, ease: 'easeInOut' }}
                  style={{
                    rotateX,
                    rotateY,
                    borderColor: isLight ? 'rgba(15, 23, 42, 0.08)' : 'rgba(255, 255, 255, 0.12)',
                    boxShadow: isLight
                      ? '0 30px 60px -28px rgba(15, 23, 42, 0.24), 0 10px 20px -12px rgba(15, 23, 42, 0.12)'
                      : '0 32px 64px -26px rgba(0, 0, 0, 0.78)',
                  }}
                  className="relative z-10 overflow-hidden rounded-[28px] border will-change-transform"
                >
                  <img
                    src={profile.photoDataUrl || ''}
                    alt={profile.name}
                    className="block h-[360px] w-[300px] object-cover sm:h-[420px] sm:w-[345px]"
                  />
                </motion.div>
              </div>
            ) : (
              <>
                <div className="relative flex flex-col items-center">
                  {/* Soft warm studio base glow + grounded contact shadow beneath the laptop edge */}
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute bottom-2 left-1/2 h-8 w-[68%] -translate-x-1/2 rounded-full blur-2xl"
                    style={{
                      background: isLight
                        ? 'radial-gradient(ellipse at center, rgba(154, 117, 50, 0.16) 0%, rgba(15, 23, 42, 0.12) 48%, transparent 76%)'
                        : 'radial-gradient(ellipse at center, rgba(210, 178, 112, 0.2) 0%, rgba(0, 0, 0, 0.65) 55%, transparent 76%)',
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
                    {/* Exact inner studio portrait ratio (1.064:1) clipped smoothly to Harish, chair & HP laptop */}
                    <div
                      className="relative overflow-hidden"
                      style={{
                        width: 'clamp(285px, 42vw, 470px)',
                        aspectRatio: '1.064 / 1',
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
                        data-sound-control="true"
                        onClick={handleToggleSound}
                        onTimeUpdate={(e) => {
                          const v = e.currentTarget;
                          if (v.duration > 0) setProgress(v.currentTime / v.duration);
                        }}
                        className="block h-full w-full cursor-pointer object-cover object-[50%_40%] border-0 outline-none select-none"
                        aria-label="Harish introduction video"
                      />
                    </div>
                  </motion.div>
                </div>

                {/* Unified Apple-glass playback dock with live audio equalizer and hairline progress track */}
                <div className="apple-dock relative mt-3 inline-flex items-center gap-1 overflow-hidden rounded-full p-1">
                  <button
                    type="button"
                    data-sound-control="true"
                    onClick={handleToggleSound}
                    className="inline-flex h-8 items-center gap-2 rounded-full px-3.5 text-[11.5px] font-medium cursor-pointer transition-colors hover:text-[var(--accent)]"
                    style={{
                      backgroundColor: needsSoundClick ? 'var(--accent-soft)' : 'transparent',
                      color: needsSoundClick ? 'var(--accent)' : 'var(--ink)',
                    }}
                    aria-label={isMuted ? 'Unmute video' : 'Mute video'}
                  >
                    {!isMuted && !needsSoundClick ? (
                      <span className="inline-flex h-3 items-end gap-[2px]" aria-hidden="true">
                        {[0, 0.16, 0.32].map((delay) => (
                          <motion.span
                            key={delay}
                            animate={{ scaleY: [0.35, 1, 0.45] }}
                            transition={{ duration: 0.72, repeat: Infinity, delay, ease: 'easeInOut' }}
                            className="h-3 w-[2px] origin-bottom rounded-full"
                            style={{ backgroundColor: 'var(--accent)' }}
                          />
                        ))}
                      </span>
                    ) : isMuted ? (
                      <VolumeX className="h-3.5 w-3.5" />
                    ) : (
                      <Volume2 className="h-3.5 w-3.5" />
                    )}
                    <span>{isMuted ? 'Play with sound' : 'Sound on'}</span>
                  </button>

                  <span
                    className="h-4 w-px"
                    style={{ backgroundColor: 'var(--border)' }}
                    aria-hidden="true"
                  />

                  <button
                    type="button"
                    data-sound-control="true"
                    onClick={handleReplay}
                    className="inline-flex h-8 items-center gap-1.5 rounded-full px-3 text-[11.5px] font-medium cursor-pointer transition-colors hover:text-[var(--accent)]"
                    style={{ color: 'var(--ink-secondary)' }}
                    aria-label="Replay video"
                  >
                    <RotateCcw className="h-3 w-3" />
                    <span>Replay</span>
                  </button>

                  {/* Hairline playback progress bar along bottom inner edge */}
                  <div
                    className="pointer-events-none absolute right-3 bottom-0 left-3 h-[1.5px] overflow-hidden rounded-full"
                    style={{ backgroundColor: 'rgba(154, 117, 50, 0.12)' }}
                    aria-hidden="true"
                  >
                    <div
                      className="h-full transition-[width] duration-150"
                      style={{
                        width: `${Math.min(100, Math.max(0, progress * 100))}%`,
                        backgroundColor: 'var(--accent)',
                      }}
                    />
                  </div>
                </div>
              </>
            )}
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
