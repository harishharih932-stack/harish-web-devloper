import { useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowUpRight,
  Code2,
  ExternalLink,
  GitBranch,
  Globe,
  Layers,
  Search,
  X,
} from 'lucide-react';
import { PROJECTS, TOTAL_LIVE_DEPLOYMENTS } from '../data/profile';
import type { Project } from '../types/project';
import { getCardFinish } from '../data/cardThemes';
import { getProjectIcon } from '../utils/projectIcons';

interface ProjectArchiveProps {
  onOpenProject: (project: Project) => void;
}

function formatHost(url: string): string {
  try {
    return new URL(url).hostname;
  } catch {
    return url.replace(/^https?:\/\//, '');
  }
}

export default function ProjectArchive({ onOpenProject }: ProjectArchiveProps) {
  const liveProjects = useMemo(
    () => PROJECTS.filter((p) => p.live_links.length > 0),
    []
  );

  const [query, setQuery] = useState('');
  const [selectedTitle, setSelectedTitle] = useState<string>(
    liveProjects[0]?.title || ''
  );
  const [iframeActive, setIframeActive] = useState(false);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return liveProjects;
    return liveProjects.filter(
      (p) =>
        p.title.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q) ||
        p.live_links.some((l) => l.url.toLowerCase().includes(q))
    );
  }, [liveProjects, query]);

  const activeProject =
    liveProjects.find((p) => p.title === selectedTitle) ||
    filtered[0] ||
    liveProjects[0];

  const activeIdx = PROJECTS.findIndex((p) => p.title === activeProject?.title);
  const finish = activeProject ? getCardFinish(activeProject.category, Math.max(0, activeIdx)) : null;
  const ActiveIcon = activeProject ? getProjectIcon(activeProject) : Globe;
  const primaryLive = activeProject?.live_links[0] || null;

  const handleSelectProject = (title: string) => {
    setSelectedTitle(title);
    setIframeActive(false);
  };

  return (
    <section className="mx-auto max-w-[1160px] px-4 py-7 sm:px-6 sm:py-9">
      {/* Compact Vercel-style header */}
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="font-mono-tech text-[10px] font-medium uppercase tracking-[0.14em]" style={{ color: 'var(--accent)' }}>
            Production Deployments · {TOTAL_LIVE_DEPLOYMENTS} Live Domains
          </p>
          <h2 className="mt-0.5 text-[1.55rem] font-semibold tracking-[-0.025em] sm:text-[1.85rem]" style={{ color: 'var(--ink)' }}>
            Live <span className="gold-word font-normal text-[1.12em]">workspace</span> console.
          </h2>
        </div>

        <span className="inline-flex items-center gap-2 rounded-full border px-3 py-1 font-mono-tech text-[10px] uppercase tracking-[0.08em]" style={{ borderColor: 'var(--border)', backgroundColor: 'var(--surface)', color: 'var(--ink-secondary)' }}>
          <span className="h-2 w-2 rounded-full bg-emerald-500" aria-hidden="true" />
          {liveProjects.length} Deployed Apps
        </span>
      </div>

      {/* Main Vercel-Inspired Split Console */}
      <div className="apple-glass overflow-hidden rounded-[20px]">
        <div className="grid grid-cols-1 lg:grid-cols-12">
          {/* Left sidebar — project list (Vercel Dashboard feel) */}
          <aside
            className="flex flex-col border-b lg:col-span-3 lg:border-r lg:border-b-0"
            style={{ borderColor: 'var(--border)', backgroundColor: 'var(--paper)' }}
          >
            <div className="border-b p-3" style={{ borderColor: 'var(--border)' }}>
              <div className="relative">
                <Search className="pointer-events-none absolute top-1/2 left-2.5 h-3.5 w-3.5 -translate-y-1/2" style={{ color: 'var(--ink-muted)' }} />
                <input
                  type="text"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Find..."
                  className="h-8 w-full rounded-lg border pr-7 pl-8 text-[12px] focus:border-[var(--accent)]"
                  style={{ backgroundColor: 'var(--surface)', borderColor: 'var(--border)', color: 'var(--ink)' }}
                  aria-label="Find deployed project"
                />
                {query && (
                  <button
                    type="button"
                    onClick={() => setQuery('')}
                    className="absolute top-1/2 right-2 -translate-y-1/2 cursor-pointer"
                    style={{ color: 'var(--ink-muted)' }}
                    aria-label="Clear search"
                  >
                    <X className="h-3 w-3" />
                  </button>
                )}
              </div>
            </div>

            <div className="arch-scroll flex max-h-[180px] gap-1 overflow-x-auto p-2 lg:max-h-[540px] lg:flex-col lg:overflow-x-hidden lg:overflow-y-auto">
              {filtered.map((project) => {
                const selected = activeProject?.title === project.title;
                return (
                  <button
                    key={project.title}
                    type="button"
                    onClick={() => handleSelectProject(project.title)}
                    className="flex shrink-0 items-center justify-between gap-2 rounded-lg px-2.5 py-2 text-left text-[12px] transition-colors cursor-pointer lg:w-full"
                    style={{
                      backgroundColor: selected ? 'var(--surface-strong)' : 'transparent',
                      color: selected ? 'var(--ink)' : 'var(--ink-secondary)',
                      fontWeight: selected ? 600 : 400,
                      border: selected ? '1px solid var(--border)' : '1px solid transparent',
                    }}
                  >
                    <span className="flex min-w-0 items-center gap-2">
                      <span
                        className={`h-1.5 w-1.5 shrink-0 rounded-full ${selected ? 'bg-emerald-500' : ''}`}
                        style={!selected ? { backgroundColor: 'var(--border-strong)' } : undefined}
                      />
                      <span className="truncate whitespace-nowrap">{project.title}</span>
                    </span>
                    <span className="hidden font-mono-tech text-[9.5px] opacity-60 tabular-nums lg:inline">
                      {project.live_links.length}
                    </span>
                  </button>
                );
              })}
            </div>
          </aside>

          {/* Right main Production Deployment panel */}
          <div className="p-4 sm:p-6 lg:col-span-9">
            <AnimatePresence mode="wait">
              {activeProject && finish && primaryLive && (
                <motion.div
                  key={activeProject.title}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -6 }}
                  transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
                >
                  {/* Panel Header */}
                  <div className="flex flex-wrap items-center justify-between gap-3 border-b pb-4" style={{ borderColor: 'var(--border)' }}>
                    <div className="flex items-center gap-2.5">
                      <span className="h-2 w-2 rounded-full bg-emerald-500" />
                      <h3 className="text-[15px] font-semibold" style={{ color: 'var(--ink)' }}>
                        Production Deployment
                      </h3>
                      <span className="font-mono-tech text-[10px] uppercase tracking-[0.08em]" style={{ color: 'var(--ink-muted)' }}>
                        · {activeProject.title}
                      </span>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      <button
                        type="button"
                        onClick={() => onOpenProject(activeProject)}
                        className="inline-flex h-8 items-center gap-1.5 rounded-lg border px-3 text-[11.5px] font-medium cursor-pointer hover:border-[var(--accent)] hover:text-[var(--accent)]"
                        style={{ borderColor: 'var(--border)', backgroundColor: 'var(--paper)', color: 'var(--ink)' }}
                      >
                        <Layers className="h-3.5 w-3.5" />
                        Architecture
                      </button>

                      {activeProject.code_url && (
                        <a
                          href={activeProject.code_url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex h-8 w-8 items-center justify-center rounded-lg border hover:border-[var(--accent)] hover:text-[var(--accent)]"
                          style={{ borderColor: 'var(--border)', backgroundColor: 'var(--paper)', color: 'var(--ink)' }}
                          aria-label={`GitHub repo for ${activeProject.title}`}
                        >
                          <Code2 className="h-3.5 w-3.5" />
                        </a>
                      )}

                      <a
                        href={primaryLive.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex h-8 items-center gap-1.5 rounded-lg px-4 text-[12px] font-medium transition-opacity hover:opacity-90"
                        style={{ backgroundColor: 'var(--ink)', color: 'var(--bg)' }}
                      >
                        Visit
                        <ArrowUpRight className="h-3.5 w-3.5" />
                      </a>
                    </div>
                  </div>

                  {/* Vercel Split Preview + Deployment Metadata */}
                  <div className="mt-5 grid grid-cols-1 gap-6 md:grid-cols-12">
                    {/* Framed Browser Viewport Preview */}
                    <div className="md:col-span-6">
                      <div
                        className="overflow-hidden rounded-[12px] border"
                        style={{ borderColor: 'var(--border)', backgroundColor: 'var(--paper)' }}
                      >
                        {/* Browser top bar */}
                        <div className="flex items-center justify-between gap-2 border-b px-3 py-2" style={{ borderColor: 'var(--border)' }}>
                          <div className="flex items-center gap-1.5">
                            <span className="h-2 w-2 rounded-full opacity-40" style={{ backgroundColor: 'var(--ink)' }} />
                            <span className="h-2 w-2 rounded-full opacity-40" style={{ backgroundColor: 'var(--ink)' }} />
                            <span className="h-2 w-2 rounded-full opacity-40" style={{ backgroundColor: 'var(--ink)' }} />
                          </div>
                          <span className="font-mono-tech truncate rounded-md border px-2 py-0.5 text-[9.5px]" style={{ borderColor: 'var(--border)', backgroundColor: 'var(--surface)', color: 'var(--ink-secondary)' }}>
                            {formatHost(primaryLive.url)}
                          </span>
                          <a
                            href={primaryLive.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="opacity-65 hover:opacity-100"
                            style={{ color: 'var(--ink)' }}
                            aria-label="Open in new tab"
                          >
                            <ExternalLink className="h-3 w-3" />
                          </a>
                        </div>

                        {/* Preview screen OR interactive iframe attempt */}
                        <div className="relative aspect-[16/10] w-full overflow-hidden">
                          {iframeActive ? (
                            <iframe
                              src={primaryLive.url}
                              title={`${activeProject.title} live preview`}
                              className="h-full w-full border-0 bg-white"
                              sandbox="allow-scripts allow-same-origin allow-forms allow-popups"
                            />
                          ) : (
                            <div
                              className="card-grain flex h-full w-full flex-col justify-between p-5"
                              style={{ background: finish.background }}
                            >
                              <div className="flex items-center justify-between">
                                <div
                                  className="flex h-10 w-10 items-center justify-center rounded-xl border"
                                  style={{ borderColor: finish.border, backgroundColor: 'rgba(255,255,255,0.08)', color: finish.accent }}
                                >
                                  <ActiveIcon className="h-5 w-5" strokeWidth={1.75} />
                                </div>
                                <span
                                  className="font-mono-tech rounded-full border px-2 py-0.5 text-[8.5px] uppercase tracking-[0.12em]"
                                  style={{ borderColor: finish.border, color: finish.accent }}
                                >
                                  {activeProject.category}
                                </span>
                              </div>

                              <div>
                                <p className="text-[18px] font-semibold leading-tight" style={{ color: finish.textPrimary }}>
                                  {activeProject.title}
                                </p>
                                <p className="mt-1 line-clamp-2 text-[11px] leading-relaxed" style={{ color: finish.textSecondary }}>
                                  {activeProject.solution}
                                </p>
                                <div className="mt-3 flex flex-wrap items-center gap-2">
                                  <button
                                    type="button"
                                    onClick={() => setIframeActive(true)}
                                    className="rounded-md border px-2.5 py-1 font-mono-tech text-[9.5px] font-medium uppercase tracking-[0.08em] cursor-pointer"
                                    style={{ borderColor: finish.border, color: finish.textPrimary, backgroundColor: 'rgba(128,128,128,0.18)' }}
                                  >
                                    Load Live Frame
                                  </button>
                                  <a
                                    href={primaryLive.url}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="rounded-md px-2.5 py-1 font-mono-tech text-[9.5px] font-medium uppercase tracking-[0.08em]"
                                    style={{ backgroundColor: finish.accent, color: '#14120E' }}
                                  >
                                    Open Site ↗
                                  </a>
                                </div>
                              </div>
                            </div>
                          )}
                        </div>
                      </div>
                    </div>

                    {/* Right Vercel Deployment Details */}
                    <div className="flex flex-col justify-between space-y-4 md:col-span-6">
                      <div>
                        <p className="font-mono-tech text-[10px]" style={{ color: 'var(--ink-muted)' }}>
                          Deployment
                        </p>
                        <p className="mt-0.5 font-mono-tech truncate text-[12px] font-medium" style={{ color: 'var(--ink)' }}>
                          {formatHost(primaryLive.url)}
                        </p>
                      </div>

                      <div>
                        <p className="font-mono-tech text-[10px]" style={{ color: 'var(--ink-muted)' }}>
                          Domains ({activeProject.live_links.length})
                        </p>
                        <div className="mt-1 space-y-1">
                          {activeProject.live_links.map((link) => (
                            <a
                              key={link.url}
                              href={link.url}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="group flex items-center gap-1.5 font-mono-tech text-[11.5px] font-medium hover:text-[var(--accent)]"
                              style={{ color: 'var(--ink)' }}
                            >
                              <span className="truncate">{formatHost(link.url)}</span>
                              <ArrowUpRight className="h-3 w-3 shrink-0 opacity-60 group-hover:opacity-100" />
                            </a>
                          ))}
                        </div>
                      </div>

                      <div className="grid grid-cols-2 gap-4">
                        <div>
                          <p className="font-mono-tech text-[10px]" style={{ color: 'var(--ink-muted)' }}>
                            Status
                          </p>
                          <p className="mt-0.5 inline-flex items-center gap-1.5 text-[12.5px] font-medium" style={{ color: 'var(--ink)' }}>
                            <span className="h-2 w-2 rounded-full bg-emerald-500" />
                            Ready
                          </p>
                        </div>
                        <div>
                          <p className="font-mono-tech text-[10px]" style={{ color: 'var(--ink-muted)' }}>
                            Primary Stack
                          </p>
                          <p className="mt-0.5 text-[12.5px] font-medium" style={{ color: 'var(--ink)' }}>
                            {activeProject.languages?.slice(0, 2).join(', ') || activeProject.category}
                          </p>
                        </div>
                      </div>

                      <div>
                        <p className="font-mono-tech text-[10px]" style={{ color: 'var(--ink-muted)' }}>
                          Source
                        </p>
                        <div className="mt-1 flex items-center gap-1.5 font-mono-tech text-[11.5px]" style={{ color: 'var(--ink)' }}>
                          <GitBranch className="h-3 w-3 shrink-0" style={{ color: 'var(--accent)' }} />
                          <span className="truncate">{activeProject.repo || activeProject.merged_repos[0] || activeProject.title}</span>
                        </div>
                        {activeProject.latest_commit && (
                          <p className="mt-1 line-clamp-1 font-mono-tech text-[10px]" style={{ color: 'var(--ink-muted)' }}>
                            {activeProject.latest_commit}
                          </p>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Bottom 3 real-data cards matching Vercel dashboard rhythm */}
                  <div className="mt-6 grid grid-cols-1 gap-3 border-t pt-5 sm:grid-cols-3" style={{ borderColor: 'var(--border)' }}>
                    <div className="rounded-[12px] border p-3.5" style={{ borderColor: 'var(--border)', backgroundColor: 'var(--paper)' }}>
                      <p className="font-mono-tech text-[9.5px] uppercase tracking-[0.1em]" style={{ color: 'var(--ink-muted)' }}>
                        Indexed Files
                      </p>
                      <p className="mt-1 text-[20px] font-semibold tabular-nums" style={{ color: 'var(--ink)' }}>
                        {activeProject.file_count || '—'}
                      </p>
                      <p className="mt-0.5 text-[11px]" style={{ color: 'var(--ink-secondary)' }}>
                        {activeProject.commit_count ? `${activeProject.commit_count} commits tracked` : activeProject.category}
                      </p>
                    </div>

                    <div className="rounded-[12px] border p-3.5" style={{ borderColor: 'var(--border)', backgroundColor: 'var(--paper)' }}>
                      <p className="font-mono-tech text-[9.5px] uppercase tracking-[0.1em]" style={{ color: 'var(--ink-muted)' }}>
                        Grouped Repos
                      </p>
                      <p className="mt-1 text-[20px] font-semibold tabular-nums" style={{ color: 'var(--ink)' }}>
                        {activeProject.grouped_repos?.length || activeProject.merged_repos.length || 1}
                      </p>
                      <p className="mt-0.5 text-[11px]" style={{ color: 'var(--ink-secondary)' }}>
                        {activeProject.live_links.length} live URL{activeProject.live_links.length > 1 ? 's' : ''}
                      </p>
                    </div>

                    <button
                      type="button"
                      onClick={() => onOpenProject(activeProject)}
                      className="flex flex-col justify-between rounded-[12px] border p-3.5 text-left cursor-pointer transition-colors hover:border-[var(--accent)]"
                      style={{ borderColor: 'var(--border)', backgroundColor: 'var(--paper)' }}
                    >
                      <p className="font-mono-tech text-[9.5px] uppercase tracking-[0.1em]" style={{ color: 'var(--accent)' }}>
                        System Diagram
                      </p>
                      <p className="mt-1 text-[13px] font-semibold" style={{ color: 'var(--ink)' }}>
                        Inspect interactive icons →
                      </p>
                      <p className="mt-0.5 text-[11px]" style={{ color: 'var(--ink-secondary)' }}>
                        Open full architecture view
                      </p>
                    </button>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </div>
    </section>
  );
}
