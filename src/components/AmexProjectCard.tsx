import { useRef, useState } from 'react';
import { motion, useMotionValue, useSpring, useTransform } from 'framer-motion';
import { ArrowUpRight, Code2 } from 'lucide-react';
import type { Project } from '../types/project';
import { getCardFinish } from '../data/cardThemes';
import { getProjectIcon } from '../utils/projectIcons';

interface AmexProjectCardProps {
  project: Project;
  index: number;
  totalCount: number;
  onSelect: (project: Project, originRect?: DOMRect) => void;
}

export default function AmexProjectCard({
  project,
  index,
  totalCount,
  onSelect,
}: AmexProjectCardProps) {
  const cardRef = useRef<HTMLDivElement | null>(null);
  const [hovered, setHovered] = useState(false);

  const finish = getCardFinish(project.category, index);
  const Icon = getProjectIcon(project);
  const primaryLive = project.live_links[0] || null;
  const serial = `${String(index + 1).padStart(2, '0')} / ${String(totalCount).padStart(2, '0')}`;

  // Smooth weighted metallic 3D perspective tilt
  const mouseX = useMotionValue(0.5);
  const mouseY = useMotionValue(0.5);
  const springConfig = { stiffness: 260, damping: 24, mass: 0.6 };

  const rotateX = useSpring(useTransform(mouseY, [0, 1], [6, -6]), springConfig);
  const rotateY = useSpring(useTransform(mouseX, [0, 1], [-7, 7]), springConfig);
  const sheenX = useSpring(useTransform(mouseX, [0, 1], [0, 100]), springConfig);
  const sheenY = useSpring(useTransform(mouseY, [0, 1], [0, 100]), springConfig);
  const sheenBg = useTransform(
    [sheenX, sheenY],
    ([x, y]) =>
      `radial-gradient(circle at ${x}% ${y}%, ${finish.sheenColor} 0%, transparent 56%)`
  );

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = cardRef.current?.getBoundingClientRect();
    if (!rect) return;
    mouseX.set((e.clientX - rect.left) / rect.width);
    mouseY.set((e.clientY - rect.top) / rect.height);
  };

  const handleMouseLeave = () => {
    setHovered(false);
    mouseX.set(0.5);
    mouseY.set(0.5);
  };

  const handleOpen = () => {
    const rect = cardRef.current?.getBoundingClientRect();
    onSelect(project, rect);
  };

  return (
    <div style={{ perspective: 1100 }} className="w-full">
      <motion.div
        ref={cardRef}
        onMouseMove={handleMouseMove}
        onMouseEnter={() => setHovered(true)}
        onMouseLeave={handleMouseLeave}
        onClick={handleOpen}
        whileTap={{ scale: 0.97 }}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            handleOpen();
          }
        }}
        role="button"
        tabIndex={0}
        aria-label={`Inspect ${project.title}`}
        style={{
          rotateX,
          rotateY,
          transformStyle: 'preserve-3d',
          background: finish.background,
          borderColor: hovered ? finish.accent : finish.border,
          boxShadow: hovered
            ? '0 26px 56px rgba(0, 0, 0, 0.24), 0 4px 12px rgba(0, 0, 0, 0.14)'
            : '0 10px 26px rgba(0, 0, 0, 0.12), 0 2px 6px rgba(0, 0, 0, 0.06)',
        }}
        className="card-grain group relative flex aspect-[1.586/1] w-full cursor-pointer flex-col justify-between overflow-hidden rounded-[18px] border p-4 sm:p-5 transition-[border-color,box-shadow] duration-200 select-none"
      >
        {/* Subtle engraved architectural rings */}
        <svg
          viewBox="0 0 320 202"
          className="pointer-events-none absolute inset-0 h-full w-full"
          preserveAspectRatio="none"
          aria-hidden="true"
        >
          <circle cx="290" cy="24" r="95" fill="none" stroke={finish.ringStroke} strokeWidth="1" />
          <circle cx="290" cy="24" r="126" fill="none" stroke={finish.ringStroke} strokeWidth="0.65" />
          <circle cx="20" cy="196" r="102" fill="none" stroke={finish.ringStroke} strokeWidth="0.7" />
        </svg>

        {/* Cursor-tracked metallic specular sheen */}
        <motion.div
          className="pointer-events-none absolute inset-0 transition-opacity duration-200"
          style={{
            background: sheenBg,
            opacity: hovered ? 1 : 0.22,
          }}
          aria-hidden="true"
        />

        {/* Hairline inner frame */}
        <div
          className="pointer-events-none absolute inset-[6px] rounded-[13px] border"
          style={{ borderColor: finish.ringStroke }}
          aria-hidden="true"
        />

        {/* Top row: Category + serial / Live status */}
        <div className="relative z-10 flex items-center justify-between gap-2">
          <p
            className="font-mono-tech text-[9px] font-medium tracking-[0.18em] uppercase"
            style={{ color: finish.accent }}
          >
            {project.category} · {serial}
          </p>
          <div className="flex items-center gap-2 shrink-0">
            {primaryLive && (
              <span
                className="inline-flex items-center gap-1 font-mono-tech text-[8.5px] uppercase tracking-[0.1em]"
                style={{ color: finish.accent }}
              >
                <span className="h-1.5 w-1.5 rounded-full" style={{ backgroundColor: finish.accent }} />
                Live
              </span>
            )}
          </div>
        </div>

        {/* Center: Distinct Project Icon Emblem + Title + Hover Summary */}
        <div className="relative z-10 my-auto py-1">
          <div className="flex items-center gap-3.5">
            <motion.div
              animate={{ scale: hovered ? 1.07 : 1, rotate: hovered ? -3 : 0 }}
              transition={{ type: 'spring', stiffness: 320, damping: 20 }}
              className="flex h-11 w-11 shrink-0 items-center justify-center rounded-[12px] border"
              style={{
                backgroundColor: 'rgba(255,255,255,0.08)',
                borderColor: hovered ? finish.accent : finish.border,
                color: finish.accent,
                boxShadow: 'inset 0 1px 0 rgba(255,255,255,0.2)',
              }}
            >
              <Icon className="h-5 w-5" strokeWidth={1.75} />
            </motion.div>

            <div className="min-w-0 flex-1">
              <h3
                className="truncate text-[15px] font-semibold tracking-[-0.015em] sm:text-[16px]"
                style={{ color: finish.textPrimary }}
              >
                {project.title}
              </h3>
              <p
                className="font-mono-tech mt-0.5 truncate text-[9.5px] tracking-[0.04em]"
                style={{ color: finish.textSecondary }}
              >
                {project.languages?.slice(0, 2).join(' · ') || project.category}
                {project.featured ? ' · Flagship' : ''}
              </p>
            </div>
          </div>

          <motion.p
            initial={false}
            animate={{ opacity: hovered ? 1 : 0.72, y: hovered ? 0 : 2 }}
            transition={{ duration: 0.18 }}
            className="mt-3 line-clamp-2 text-[11px] leading-[1.45]"
            style={{ color: finish.textSecondary }}
          >
            {project.problem}
          </motion.p>
        </div>

        {/* Bottom row: Key highlight tag + Quick actions */}
        <div className="relative z-10 flex items-center justify-between gap-2 pt-1">
          <span
            className="font-mono-tech truncate text-[9px] uppercase tracking-[0.08em]"
            style={{ color: finish.textSecondary }}
          >
            {project.highlights[0] || finish.name}
          </span>

          <div className="flex shrink-0 items-center gap-1.5" onClick={(e) => e.stopPropagation()}>
            {primaryLive && (
              <a
                href={primaryLive.url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex h-6 items-center gap-0.5 rounded-full border px-2 font-mono-tech text-[9px] font-medium uppercase tracking-[0.08em] transition-opacity hover:opacity-100"
                style={{
                  borderColor: finish.border,
                  color: finish.textPrimary,
                  backgroundColor: 'rgba(128,128,128,0.14)',
                  opacity: hovered ? 1 : 0.82,
                }}
                aria-label={`Open live site for ${project.title}`}
              >
                Live
                <ArrowUpRight className="h-2.5 w-2.5" />
              </a>
            )}
            {project.code_url && (
              <a
                href={project.code_url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex h-6 w-6 items-center justify-center rounded-full border transition-opacity hover:opacity-100"
                style={{
                  borderColor: finish.border,
                  color: finish.textPrimary,
                  backgroundColor: 'rgba(128,128,128,0.14)',
                  opacity: hovered ? 1 : 0.72,
                }}
                aria-label={`Open GitHub repo for ${project.title}`}
              >
                <Code2 className="h-2.5 w-2.5" />
              </a>
            )}
            <span
              className="inline-flex h-6 items-center rounded-full px-1.5 font-mono-tech text-[9px] font-medium uppercase tracking-[0.08em] transition-transform duration-200 group-hover:translate-x-0.5"
              style={{ color: finish.accent }}
            >
              Open →
            </span>
          </div>
        </div>
      </motion.div>
    </div>
  );
}
