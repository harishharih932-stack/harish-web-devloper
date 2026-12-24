import { useEffect, useMemo } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  Code2,
  FileCode2,
  FolderGit2,
} from 'lucide-react';
import type { Project } from '../types/project';
import { getCardFinish } from '../data/cardThemes';
import { getProjectIcon } from '../utils/projectIcons';
import NeuralArchGraph from './NeuralArchGraph';

interface CaseStudyModalProps {
  project: Project | null;
  projectIndex: number;
  totalCount: number;
  originRect?: DOMRect | null;
  onClose: () => void;
  onNavigate: (direction: 'prev' | 'next') => void;
}

function isCleanReadmeSummary(text?: string): boolean {
  if (!text) return false;
  const trimmed = text.trim();
  if (trimmed.length < 48) return false;
  const lower = trimmed.toLowerCase();
  if (lower.startsWith('bhai') || lower.includes('credits phir khatam') || lower === 'readme') {
    return false;
  }
  return true;
}

export default function CaseStudyModal({
  project,
  projectIndex,
  totalCount,
  originRect,
  onClose,
  onNavigate,
}: CaseStudyModalProps) {
  useEffect(() => {
    if (!project) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
      if (e.key === 'ArrowRight') onNavigate('next');
      if (e.key === 'ArrowLeft') onNavigate('prev');
    };

    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [project, onClose, onNavigate]);

  // Smooth full-screen cinematic zoom entry originating from clicked card position
  const zoomInitial = useMemo(() => {
    if (!originRect || typeof window === 'undefined') {
      return { opacity: 0, scale: 0.94, y: 24 };
    }
    const cx = window.innerWidth / 2;
    const cy = window.innerHeight / 2;
    return {
      opacity: 0,
      scale: 0.45,
      x: (originRect.left + originRect.width / 2 - cx) * 0.4,
      y: (originRect.top + originRect.height / 2 - cy) * 0.4,
    };
  }, [originRect]);

  const finish = project ? getCardFinish(project.category, projectIndex) : null;
  const Icon = project ? getProjectIcon(project) : null;

  return (
    <AnimatePresence>
      {project && finish && Icon && (
        <motion.div
          key={project.title}
          initial={zoomInitial}
          animate={{ opacity: 1, scale: 1, x: 0, y: 0 }}
          exit={{ opacity: 0, scale: 0.96, y: 16 }}
          transition={{ duration: 0.36, ease: [0.16, 1, 0.3, 1] }}
          className="fixed inset-0 z-50 h-screen w-screen overflow-y-auto"
          style={{ backgroundColor: 'var(--bg)', color: 'var(--ink)' }}
          role="dialog"
          aria-modal="true"
          aria-labelledby="project-fullscreen-title"
        >
          {/* Sticky clean full-width navigation header */}
          <header
            className="sticky top-0 z-30 border-b px-4 py-3 sm:px-8"
            style={{
              backgroundColor: 'var(--surface-strong)',
              borderColor: 'var(--border)',
              backdropFilter: 'blur(20px)',
            }}
          >
            <div className="mx-auto flex max-w-[1280px] flex-wrap items-center justify-between gap-3">
              <div className="flex min-w-0 items-center gap-3">
                <button
                  type="button"
                  onClick={onClose}
                  className="inline-flex h-9 shrink-0 items-center gap-1.5 rounded-full border px-3.5 text-[12px] font-medium cursor-pointer transition-colors hover:border-[var(--accent)] hover:text-[var(--accent)]"
                  style={{ borderColor: 'var(--border)', backgroundColor: 'var(--paper)', color: 'var(--ink)' }}
                >
                  <ArrowLeft className="h-3.5 w-3.5" />
                  Back
                </button>

                <div
                  className="card-grain hidden h-9 w-9 shrink-0 items-center justify-center rounded-[10px] border sm:flex"
                  style={{ background: finish.background, borderColor: finish.border, color: finish.accent }}
                >
                  <Icon className="h-4 w-4" strokeWidth={1.85} />
                </div>

                <div className="min-w-0">
                  <h2
                    id="project-fullscreen-title"
                    className="truncate text-[16px] leading-tight font-semibold tracking-[-0.02em] sm:text-[18px]"
                    style={{ color: 'var(--ink)' }}
                  >
                    {project.title}
                  </h2>
                  <p className="font-mono-tech truncate text-[9.5px] uppercase tracking-[0.1em]" style={{ color: 'var(--ink-muted)' }}>
                    {project.category} · {String(projectIndex + 1).padStart(2, '0')} / {totalCount}
                    {project.languages?.length ? ` · ${project.languages.slice(0, 2).join(', ')}` : ''}
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                {project.live_links[0] && (
                  <a
                    href={project.live_links[0].url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex h-9 items-center gap-1.5 rounded-full px-4 text-[12px] font-medium transition-opacity hover:opacity-90"
                    style={{ backgroundColor: 'var(--ink)', color: 'var(--bg)' }}
                  >
                    Live Website
                    <ArrowUpRight className="h-3.5 w-3.5" />
                  </a>
                )}
                {project.code_url && (
                  <a
                    href={project.code_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex h-9 items-center gap-1.5 rounded-full border px-3.5 text-[12px] font-medium hover:border-[var(--accent)] hover:text-[var(--accent)]"
                    style={{ borderColor: 'var(--border)', backgroundColor: 'var(--paper)', color: 'var(--ink)' }}
                  >
                    <Code2 className="h-3.5 w-3.5" />
                    GitHub
                  </a>
                )}
                <button
                  type="button"
                  onClick={() => onNavigate('prev')}
                  className="inline-flex h-9 w-9 items-center justify-center rounded-full border cursor-pointer hover:border-[var(--accent)] hover:text-[var(--accent)]"
                  style={{ borderColor: 'var(--border)', backgroundColor: 'var(--paper)', color: 'var(--ink)' }}
                  aria-label="Previous project"
                >
                  <ArrowLeft className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => onNavigate('next')}
                  className="inline-flex h-9 w-9 items-center justify-center rounded-full border cursor-pointer hover:border-[var(--accent)] hover:text-[var(--accent)]"
                  style={{ borderColor: 'var(--border)', backgroundColor: 'var(--paper)', color: 'var(--ink)' }}
                  aria-label="Next project"
                >
                  <ArrowRight className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          </header>

          {/* Spacious Full-Screen Natural Scroll Body */}
          <div className="mx-auto max-w-[1280px] px-4 py-7 sm:px-8 sm:py-9">
            {/* Problem & Solution */}
            <div className="mb-7 grid grid-cols-1 gap-4 md:grid-cols-2">
              <div
                className="rounded-[18px] border p-5"
                style={{ backgroundColor: 'var(--surface)', borderColor: 'var(--border)' }}
              >
                <p className="font-mono-tech text-[10px] font-medium uppercase tracking-[0.14em]" style={{ color: 'var(--alert)' }}>
                  01 · The Problem
                </p>
                <p className="mt-2 text-[14px] leading-[1.68]" style={{ color: 'var(--ink-secondary)' }}>
                  {project.problem}
                </p>
              </div>

              <div
                className="rounded-[18px] border p-5"
                style={{ backgroundColor: 'var(--surface)', borderColor: 'var(--border)' }}
              >
                <p className="font-mono-tech text-[10px] font-medium uppercase tracking-[0.14em]" style={{ color: 'var(--accent)' }}>
                  02 · The Solution
                </p>
                <p className="mt-2 text-[14px] leading-[1.68]" style={{ color: 'var(--ink)' }}>
                  {project.solution}
                </p>
              </div>
            </div>

            {/* Full-Width Airy Icon-Based Architecture Stage */}
            <section className="mb-8">
              <p className="mb-3 font-mono-tech text-[10px] font-medium uppercase tracking-[0.14em]" style={{ color: 'var(--accent)' }}>
                03 · System Architecture
              </p>
              <NeuralArchGraph project={project} />
            </section>

            {/* Highlights + Documentation + Source Files */}
            <div className="mb-8 grid grid-cols-1 gap-6 lg:grid-cols-12">
              <div
                className="rounded-[18px] border p-5 sm:p-6 lg:col-span-6"
                style={{ backgroundColor: 'var(--surface)', borderColor: 'var(--border)' }}
              >
                <p className="mb-3 font-mono-tech text-[10px] font-medium uppercase tracking-[0.14em]" style={{ color: 'var(--accent)' }}>
                  04 · Key Capabilities
                </p>
                <ul className="space-y-2.5">
                  {project.highlights.map((item) => (
                    <li
                      key={item}
                      className="flex items-start gap-2.5 text-[13.5px] leading-[1.6]"
                      style={{ color: 'var(--ink-secondary)' }}
                    >
                      <span className="mt-2.5 h-1.5 w-1.5 shrink-0 rounded-full" style={{ backgroundColor: 'var(--accent)' }} />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="space-y-5 lg:col-span-6">
                {isCleanReadmeSummary(project.readme_summary) && (
                  <div
                    className="rounded-[18px] border p-5"
                    style={{ backgroundColor: 'var(--surface)', borderColor: 'var(--border)' }}
                  >
                    <p className="mb-2 font-mono-tech text-[10px] font-medium uppercase tracking-[0.14em]" style={{ color: 'var(--accent)' }}>
                      Documentation Notes
                    </p>
                    <p className="text-[13.5px] leading-[1.68]" style={{ color: 'var(--ink-secondary)' }}>
                      {project.readme_summary}
                    </p>
                  </div>
                )}

                {project.key_files && project.key_files.length > 0 && (
                  <div
                    className="rounded-[18px] border p-5"
                    style={{ backgroundColor: 'var(--surface)', borderColor: 'var(--border)' }}
                  >
                    <p className="mb-3 inline-flex items-center gap-1.5 font-mono-tech text-[10px] font-medium uppercase tracking-[0.14em]" style={{ color: 'var(--accent)' }}>
                      <FileCode2 className="h-3.5 w-3.5" />
                      Indexed Source Files
                    </p>
                    <div className="flex flex-wrap gap-2">
                      {project.key_files.map((file) => (
                        <span
                          key={file}
                          className="rounded-lg border px-2.5 py-1 font-mono-tech text-[11px]"
                          style={{ backgroundColor: 'var(--paper)', borderColor: 'var(--border)', color: 'var(--ink-secondary)' }}
                        >
                          {file}
                        </span>
                      ))}
                    </div>
                  </div>
                )}

                {project.latest_commit && (
                  <div
                    className="rounded-[18px] border p-4"
                    style={{ backgroundColor: 'var(--paper)', borderColor: 'var(--border)' }}
                  >
                    <p className="font-mono-tech text-[9.5px] uppercase tracking-[0.1em]" style={{ color: 'var(--ink-muted)' }}>
                      Latest Commit
                    </p>
                    <p className="mt-1 font-mono-tech text-[11.5px] leading-relaxed" style={{ color: 'var(--ink)' }}>
                      {project.latest_commit}
                    </p>
                  </div>
                )}
              </div>
            </div>

            {/* Extra Live URLs & Grouped Repos */}
            {project.grouped_repos && project.grouped_repos.length > 0 && (
              <section className="mb-8">
                <p className="mb-3 inline-flex items-center gap-1.5 font-mono-tech text-[10px] font-medium uppercase tracking-[0.14em]" style={{ color: 'var(--accent)' }}>
                  <FolderGit2 className="h-3.5 w-3.5" />
                  Grouped Repositories ({project.grouped_repos.length})
                </p>
                <div
                  className="divide-y overflow-hidden rounded-[18px] border"
                  style={{ borderColor: 'var(--border)', backgroundColor: 'var(--surface)' }}
                >
                  {project.grouped_repos.map((entry) => (
                    <div
                      key={entry.name}
                      className="flex flex-wrap items-center justify-between gap-3 px-5 py-3 text-[13px]"
                      style={{ borderColor: 'var(--border)' }}
                    >
                      <div className="flex min-w-0 items-center gap-3">
                        <span className="font-mono-tech truncate font-medium" style={{ color: 'var(--ink)' }}>
                          {entry.name}
                        </span>
                        {entry.language && (
                          <span className="font-mono-tech text-[10px] uppercase" style={{ color: 'var(--ink-muted)' }}>
                            {entry.language}
                          </span>
                        )}
                      </div>
                      <div className="flex shrink-0 items-center gap-4">
                        {entry.live_url && (
                          <a href={entry.live_url} target="_blank" rel="noopener noreferrer" className="editorial-link text-[12px] font-medium">
                            Live <ArrowUpRight className="h-3.5 w-3.5" />
                          </a>
                        )}
                        {entry.github_url && (
                          <a href={entry.github_url} target="_blank" rel="noopener noreferrer" className="font-mono-tech text-[11px] hover:text-[var(--accent)]" style={{ color: 'var(--ink-secondary)' }}>
                            Repo ↗
                          </a>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </section>
            )}

            {/* Bottom Back / Next footer */}
            <div className="flex items-center justify-between border-t pt-6 pb-8" style={{ borderColor: 'var(--border)' }}>
              <button
                type="button"
                onClick={onClose}
                className="editorial-link text-[13px] font-medium cursor-pointer"
              >
                ← Back to Projects
              </button>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => onNavigate('prev')}
                  className="inline-flex h-9 items-center gap-1.5 rounded-full border px-4 text-[12px] font-medium cursor-pointer hover:border-[var(--accent)] hover:text-[var(--accent)]"
                  style={{ borderColor: 'var(--border)', backgroundColor: 'var(--surface)', color: 'var(--ink)' }}
                >
                  <ArrowLeft className="h-3.5 w-3.5" />
                  Previous
                </button>
                <button
                  type="button"
                  onClick={() => onNavigate('next')}
                  className="inline-flex h-9 items-center gap-1.5 rounded-full border px-4 text-[12px] font-medium cursor-pointer hover:border-[var(--accent)] hover:text-[var(--accent)]"
                  style={{ borderColor: 'var(--border)', backgroundColor: 'var(--surface)', color: 'var(--ink)' }}
                >
                  Next
                  <ArrowRight className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
