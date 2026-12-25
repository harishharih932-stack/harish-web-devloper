import { useEffect, useMemo } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  Code2,
  GitBranch,
  Layers,
} from 'lucide-react';
import type { Project } from '../types/project';
import { getCardFinish } from '../data/cardThemes';
import { getArchitectureForProject } from '../data/architectures';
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

function isCleanSummary(text?: string): boolean {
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

  const zoomInitial = useMemo(() => {
    if (!originRect || typeof window === 'undefined') {
      return { opacity: 0, scale: 0.95, y: 20 };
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
  const arch = useMemo(() => (project ? getArchitectureForProject(project) : null), [project]);

  const layers = useMemo(() => {
    if (!arch) return [];
    return [0, 1, 2, 3]
      .map((layerIdx) => ({
        index: layerIdx,
        title: arch.layerTitles[layerIdx],
        nodes: arch.nodes.filter((n) => n.layer === layerIdx),
      }))
      .filter((group) => group.nodes.length > 0);
  }, [arch]);

  return (
    <AnimatePresence>
      {project && finish && Icon && arch && (
        <motion.div
          key={project.title}
          initial={zoomInitial}
          animate={{ opacity: 1, scale: 1, x: 0, y: 0 }}
          exit={{ opacity: 0, scale: 0.96, y: 14 }}
          transition={{ duration: 0.34, ease: [0.16, 1, 0.3, 1] }}
          className="fixed inset-0 z-50 h-screen w-screen overflow-y-auto"
          style={{ backgroundColor: 'var(--bg)', color: 'var(--ink)' }}
          role="dialog"
          aria-modal="true"
          aria-labelledby="project-fullscreen-title"
        >
          {/* Compact sticky navigation header */}
          <header
            className="sticky top-0 z-30 border-b px-4 py-2.5 sm:px-6"
            style={{
              backgroundColor: 'var(--surface-strong)',
              borderColor: 'var(--border)',
              backdropFilter: 'blur(20px)',
            }}
          >
            <div className="mx-auto flex max-w-[1040px] flex-wrap items-center justify-between gap-2.5">
              <div className="flex min-w-0 items-center gap-2.5">
                <button
                  type="button"
                  onClick={onClose}
                  className="inline-flex h-8 shrink-0 items-center gap-1 rounded-full border px-3 text-[11.5px] font-medium cursor-pointer transition-colors hover:border-[var(--accent)] hover:text-[var(--accent)]"
                  style={{ borderColor: 'var(--border)', backgroundColor: 'var(--paper)', color: 'var(--ink)' }}
                >
                  <ArrowLeft className="h-3 w-3" />
                  Back
                </button>

                <div
                  className="card-grain hidden h-8 w-8 shrink-0 items-center justify-center rounded-[9px] border sm:flex"
                  style={{ background: finish.background, borderColor: finish.border, color: finish.accent }}
                >
                  <Icon className="h-3.5 w-3.5" strokeWidth={1.85} />
                </div>

                <div className="min-w-0">
                  <h2
                    id="project-fullscreen-title"
                    className="truncate text-[14.5px] leading-tight font-semibold tracking-[-0.02em] sm:text-[15.5px]"
                    style={{ color: 'var(--ink)' }}
                  >
                    {project.title}
                  </h2>
                  <p className="font-mono-tech truncate text-[9px] uppercase tracking-[0.1em]" style={{ color: 'var(--ink-muted)' }}>
                    {project.category} · {String(projectIndex + 1).padStart(2, '0')} / {totalCount}
                    {project.languages?.length ? ` · ${project.languages.slice(0, 3).join(', ')}` : ''}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-1.5">
                {project.live_links[0] && (
                  <a
                    href={project.live_links[0].url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex h-8 items-center gap-1 rounded-full px-3.5 text-[11.5px] font-medium transition-opacity hover:opacity-90"
                    style={{ backgroundColor: 'var(--ink)', color: 'var(--bg)' }}
                  >
                    Live
                    <ArrowUpRight className="h-3 w-3" />
                  </a>
                )}
                {project.code_url && (
                  <a
                    href={project.code_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex h-8 items-center gap-1 rounded-full border px-3 text-[11.5px] font-medium hover:border-[var(--accent)] hover:text-[var(--accent)]"
                    style={{ borderColor: 'var(--border)', backgroundColor: 'var(--paper)', color: 'var(--ink)' }}
                  >
                    <Code2 className="h-3 w-3" />
                    GitHub
                  </a>
                )}
                <button
                  type="button"
                  onClick={() => onNavigate('prev')}
                  className="inline-flex h-8 w-8 items-center justify-center rounded-full border cursor-pointer hover:border-[var(--accent)] hover:text-[var(--accent)]"
                  style={{ borderColor: 'var(--border)', backgroundColor: 'var(--paper)', color: 'var(--ink)' }}
                  aria-label="Previous project"
                >
                  <ArrowLeft className="h-3 w-3" />
                </button>
                <button
                  type="button"
                  onClick={() => onNavigate('next')}
                  className="inline-flex h-8 w-8 items-center justify-center rounded-full border cursor-pointer hover:border-[var(--accent)] hover:text-[var(--accent)]"
                  style={{ borderColor: 'var(--border)', backgroundColor: 'var(--paper)', color: 'var(--ink)' }}
                  aria-label="Next project"
                >
                  <ArrowRight className="h-3 w-3" />
                </button>
              </div>
            </div>
          </header>

          {/* Compact, IIT-level Engineering Case Study Body */}
          <div className="mx-auto max-w-[1040px] px-4 py-6 sm:px-6 sm:py-7">
            {/* Technical Overview & Key Specification Strip */}
            <section className="mb-6 border-b pb-5" style={{ borderColor: 'var(--border)' }}>
              <p className="text-[13px] font-medium leading-relaxed sm:text-[13.5px]" style={{ color: 'var(--ink)' }}>
                {arch.subtitle}
              </p>

              {arch.specBadges.length > 0 && (
                <div className="mt-3.5 grid grid-cols-1 gap-2.5 sm:grid-cols-3">
                  {arch.specBadges.map((spec) => (
                    <div
                      key={spec.label}
                      className="rounded-xl border px-3.5 py-2"
                      style={{ backgroundColor: 'var(--paper)', borderColor: 'var(--border)' }}
                    >
                      <span
                        className="block font-mono-tech text-[9px] uppercase tracking-[0.12em]"
                        style={{ color: 'var(--ink-muted)' }}
                      >
                        {spec.label}
                      </span>
                      <span className="mt-0.5 block text-[12px] font-medium" style={{ color: 'var(--ink)' }}>
                        {spec.value}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </section>

            {/* 01 · Problem Formulation & 02 · Engineered Solution */}
            <div className="mb-6 grid grid-cols-1 gap-3.5 md:grid-cols-2">
              <div
                className="rounded-[14px] border p-4"
                style={{ backgroundColor: 'var(--surface)', borderColor: 'var(--border)' }}
              >
                <p className="font-mono-tech text-[9.5px] font-medium uppercase tracking-[0.12em]" style={{ color: 'var(--alert)' }}>
                  01 · Problem Formulation
                </p>
                <p className="mt-1.5 text-[12.5px] leading-[1.62]" style={{ color: 'var(--ink-secondary)' }}>
                  {project.problem}
                </p>
              </div>

              <div
                className="rounded-[14px] border p-4"
                style={{ backgroundColor: 'var(--surface)', borderColor: 'var(--border)' }}
              >
                <p className="font-mono-tech text-[9.5px] font-medium uppercase tracking-[0.12em]" style={{ color: 'var(--accent)' }}>
                  02 · Engineered Solution
                </p>
                <p className="mt-1.5 text-[12.5px] leading-[1.62]" style={{ color: 'var(--ink)' }}>
                  {project.solution}
                </p>
              </div>
            </div>

            {/* 03 · Interactive System Architecture Diagram */}
            <section className="mb-6">
              <p className="mb-2.5 font-mono-tech text-[9.5px] font-medium uppercase tracking-[0.12em]" style={{ color: 'var(--accent)' }}>
                03 · System Architecture
              </p>
              <NeuralArchGraph project={project} />
            </section>

            {/* 04 · Deep Layer-by-Layer Technical Breakdown */}
            <section className="mb-6">
              <p className="mb-3 inline-flex items-center gap-1.5 font-mono-tech text-[9.5px] font-medium uppercase tracking-[0.12em]" style={{ color: 'var(--accent)' }}>
                <Layers className="h-3.5 w-3.5" />
                04 · Layer-by-Layer System Breakdown
              </p>

              <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
                {layers.map((layer) => (
                  <div
                    key={layer.index}
                    className="rounded-[14px] border p-4"
                    style={{ backgroundColor: 'var(--surface)', borderColor: 'var(--border)' }}
                  >
                    <div className="mb-2.5 flex items-center gap-2 border-b pb-2" style={{ borderColor: 'var(--border)' }}>
                      <span
                        className="font-mono-tech rounded px-1.5 py-0.5 text-[9px] font-medium"
                        style={{ backgroundColor: 'var(--accent-soft)', color: 'var(--accent)' }}
                      >
                        L{layer.index + 1}
                      </span>
                      <h3 className="text-[12.5px] font-semibold tracking-[-0.01em]" style={{ color: 'var(--ink)' }}>
                        {layer.title}
                      </h3>
                    </div>

                    <div className="space-y-3">
                      {layer.nodes.map((node) => (
                        <div key={node.id}>
                          <div className="flex flex-wrap items-center gap-1.5">
                            <span className="text-[12px] font-semibold" style={{ color: 'var(--ink)' }}>
                              {node.label}
                            </span>
                            {node.protocol && (
                              <span
                                className="rounded-full border px-2 py-0.5 font-mono-tech text-[9px]"
                                style={{ borderColor: 'var(--gold-line)', color: 'var(--ink-muted)', backgroundColor: 'var(--paper)' }}
                              >
                                {node.protocol}
                              </span>
                            )}
                          </div>
                          <p className="mt-1 text-[12px] leading-[1.58]" style={{ color: 'var(--ink-secondary)' }}>
                            {node.detail}
                          </p>
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </section>

            {/* 05 · Design Rationale, Signal Flow & Capabilities */}
            <div className="mb-6 grid grid-cols-1 gap-3.5 lg:grid-cols-12">
              <div
                className="rounded-[14px] border p-4 lg:col-span-6"
                style={{ backgroundColor: 'var(--surface)', borderColor: 'var(--border)' }}
              >
                <p className="mb-2 font-mono-tech text-[9.5px] font-medium uppercase tracking-[0.12em]" style={{ color: 'var(--accent)' }}>
                  05 · Architecture Rationale
                </p>
                <p className="text-[12.5px] leading-[1.64]" style={{ color: 'var(--ink-secondary)' }}>
                  {arch.engineeringNote}
                </p>

                {project.flow && project.flow.length > 0 && (
                  <div className="mt-4 border-t pt-3" style={{ borderColor: 'var(--border)' }}>
                    <p className="mb-2 inline-flex items-center gap-1.5 font-mono-tech text-[9px] uppercase tracking-[0.1em]" style={{ color: 'var(--ink-muted)' }}>
                      <GitBranch className="h-3 w-3" />
                      Execution Pipeline
                    </p>
                    <ol className="space-y-1.5">
                      {project.flow.map((step, i) => (
                        <li
                          key={step}
                          className="flex items-start gap-2 text-[12px] leading-[1.5]"
                          style={{ color: 'var(--ink-secondary)' }}
                        >
                          <span className="font-mono-tech mt-0.5 text-[9.5px] font-medium shrink-0" style={{ color: 'var(--accent)' }}>
                            {String(i + 1).padStart(2, '0')}
                          </span>
                          <span>{step}</span>
                        </li>
                      ))}
                    </ol>
                  </div>
                )}

                {isCleanSummary(project.readme_summary) && (
                  <div className="mt-4 border-t pt-3" style={{ borderColor: 'var(--border)' }}>
                    <p className="mb-1.5 font-mono-tech text-[9px] uppercase tracking-[0.1em]" style={{ color: 'var(--ink-muted)' }}>
                      Implementation Notes
                    </p>
                    <p className="text-[12px] leading-[1.6]" style={{ color: 'var(--ink-secondary)' }}>
                      {project.readme_summary}
                    </p>
                  </div>
                )}
              </div>

              <div
                className="rounded-[14px] border p-4 lg:col-span-6"
                style={{ backgroundColor: 'var(--surface)', borderColor: 'var(--border)' }}
              >
                <p className="mb-2.5 font-mono-tech text-[9.5px] font-medium uppercase tracking-[0.12em]" style={{ color: 'var(--accent)' }}>
                  06 · Key Engineering Capabilities
                </p>
                <ul className="space-y-2">
                  {project.highlights.map((item) => (
                    <li
                      key={item}
                      className="flex items-start gap-2 text-[12.5px] leading-[1.58]"
                      style={{ color: 'var(--ink-secondary)' }}
                    >
                      <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full" style={{ backgroundColor: 'var(--accent)' }} />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>

                {project.topics && project.topics.length > 0 && (
                  <div className="mt-4 flex flex-wrap gap-1.5 border-t pt-3" style={{ borderColor: 'var(--border)' }}>
                    {project.topics.slice(0, 8).map((topic) => (
                      <span
                        key={topic}
                        className="rounded-full border px-2 py-0.5 font-mono-tech text-[9.5px]"
                        style={{ borderColor: 'var(--border)', backgroundColor: 'var(--paper)', color: 'var(--ink-muted)' }}
                      >
                        {topic}
                      </span>
                    ))}
                  </div>
                )}
              </div>
            </div>

            {/* Clean Bottom Navigation */}
            <div className="flex flex-wrap items-center justify-between gap-3 border-t pt-4 pb-6" style={{ borderColor: 'var(--border)' }}>
              <button
                type="button"
                onClick={onClose}
                className="editorial-link text-[12px] font-medium cursor-pointer"
              >
                ← Back to Projects
              </button>

              <div className="flex items-center gap-2">
                {project.live_links[0] && (
                  <a
                    href={project.live_links[0].url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex h-8 items-center gap-1 rounded-full px-3.5 text-[11.5px] font-medium"
                    style={{ backgroundColor: 'var(--ink)', color: 'var(--bg)' }}
                  >
                    Visit Live
                    <ArrowUpRight className="h-3 w-3" />
                  </a>
                )}
                {project.code_url && (
                  <a
                    href={project.code_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex h-8 items-center gap-1 rounded-full border px-3 text-[11.5px] font-medium hover:border-[var(--accent)] hover:text-[var(--accent)]"
                    style={{ borderColor: 'var(--border)', backgroundColor: 'var(--surface)', color: 'var(--ink)' }}
                  >
                    Source
                    <ArrowUpRight className="h-3 w-3" />
                  </a>
                )}
                <button
                  type="button"
                  onClick={() => onNavigate('prev')}
                  className="inline-flex h-8 items-center gap-1 rounded-full border px-3 text-[11.5px] font-medium cursor-pointer hover:border-[var(--accent)] hover:text-[var(--accent)]"
                  style={{ borderColor: 'var(--border)', backgroundColor: 'var(--surface)', color: 'var(--ink)' }}
                >
                  <ArrowLeft className="h-3 w-3" />
                  Prev
                </button>
                <button
                  type="button"
                  onClick={() => onNavigate('next')}
                  className="inline-flex h-8 items-center gap-1 rounded-full border px-3 text-[11.5px] font-medium cursor-pointer hover:border-[var(--accent)] hover:text-[var(--accent)]"
                  style={{ borderColor: 'var(--border)', backgroundColor: 'var(--surface)', color: 'var(--ink)' }}
                >
                  Next
                  <ArrowRight className="h-3 w-3" />
                </button>
              </div>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
