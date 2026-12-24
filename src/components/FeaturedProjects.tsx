import { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { Search, X } from 'lucide-react';
import { FEATURED_PROJECTS, PROJECTS } from '../data/profile';
import type { Project } from '../types/project';
import AmexProjectCard from './AmexProjectCard';

interface FeaturedProjectsProps {
  onOpenProject: (project: Project, originRect?: DOMRect) => void;
}

export default function FeaturedProjects({ onOpenProject }: FeaturedProjectsProps) {
  const [scope, setScope] = useState<'all' | 'flagship'>('all');
  const [category, setCategory] = useState<string>('All');
  const [query, setQuery] = useState('');

  const baseList = scope === 'flagship' ? FEATURED_PROJECTS : PROJECTS;

  const categories = useMemo(() => {
    const counts = new Map<string, number>();
    for (const p of baseList) {
      counts.set(p.category, (counts.get(p.category) || 0) + 1);
    }
    return [
      { name: 'All', count: baseList.length },
      ...Array.from(counts.entries())
        .sort((a, b) => b[1] - a[1])
        .map(([name, count]) => ({ name, count })),
    ];
  }, [baseList]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return baseList.filter((project) => {
      if (category !== 'All' && project.category !== category) return false;
      if (!q) return true;
      const haystack = [
        project.title,
        project.category,
        project.problem,
        project.solution,
        project.highlights.join(' '),
        (project.languages || []).join(' '),
        (project.topics || []).join(' '),
      ]
        .join(' ')
        .toLowerCase();
      return haystack.includes(q);
    });
  }, [baseList, category, query]);

  return (
    <section className="mx-auto max-w-[1160px] px-4 py-8 sm:px-6 sm:py-10">
      <div className="mb-6 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p
            className="font-mono-tech text-[10px] font-medium uppercase tracking-[0.14em]"
            style={{ color: 'var(--accent)' }}
          >
            Projects Collection · {PROJECTS.length} Builds
          </p>
          <h2
            className="mt-1 text-[1.75rem] leading-tight font-semibold tracking-[-0.03em] sm:text-[2.1rem]"
            style={{ color: 'var(--ink)' }}
          >
            Explore every <span className="gold-word font-normal text-[1.12em]">project</span> card.
          </h2>
          <p className="mt-1 text-[13px]" style={{ color: 'var(--ink-secondary)' }}>
            Hover to tilt &amp; preview — click any card to zoom into its interactive icon architecture.
          </p>
        </div>

        <span
          className="font-mono-tech shrink-0 text-[10.5px] uppercase tracking-[0.08em] tabular-nums"
          style={{ color: 'var(--ink-muted)' }}
        >
          Showing {filtered.length} / {baseList.length}
        </span>
      </div>

      {/* Frosted glass filter dock */}
      <div className="apple-glass mb-7 rounded-[20px] p-3.5 sm:p-4">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div
            className="inline-flex self-start rounded-full border p-0.5"
            style={{ borderColor: 'var(--border)', backgroundColor: 'var(--paper)' }}
          >
            <button
              type="button"
              onClick={() => {
                setScope('all');
                setCategory('All');
              }}
              className="rounded-full px-3.5 py-1.5 text-[11.5px] font-medium cursor-pointer transition-colors"
              style={{
                backgroundColor: scope === 'all' ? 'var(--ink)' : 'transparent',
                color: scope === 'all' ? 'var(--bg)' : 'var(--ink-secondary)',
              }}
            >
              All ({PROJECTS.length})
            </button>
            <button
              type="button"
              onClick={() => {
                setScope('flagship');
                setCategory('All');
              }}
              className="rounded-full px-3.5 py-1.5 text-[11.5px] font-medium cursor-pointer transition-colors"
              style={{
                backgroundColor: scope === 'flagship' ? 'var(--ink)' : 'transparent',
                color: scope === 'flagship' ? 'var(--bg)' : 'var(--ink-secondary)',
              }}
            >
              Flagship ({FEATURED_PROJECTS.length})
            </button>
          </div>

          <div className="relative w-full sm:w-72">
            <Search
              className="pointer-events-none absolute top-1/2 left-3.5 h-3.5 w-3.5 -translate-y-1/2"
              style={{ color: 'var(--ink-muted)' }}
            />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search projects, ESP32, OCR..."
              className="h-9 w-full rounded-full border pr-8 pl-9 text-[12.5px] focus:border-[var(--accent)]"
              style={{ backgroundColor: 'var(--paper)', borderColor: 'var(--border)', color: 'var(--ink)' }}
              aria-label="Search projects"
            />
            {query && (
              <button
                type="button"
                onClick={() => setQuery('')}
                className="absolute top-1/2 right-2.5 -translate-y-1/2 p-1 cursor-pointer"
                style={{ color: 'var(--ink-muted)' }}
                aria-label="Clear search"
              >
                <X className="h-3 w-3" />
              </button>
            )}
          </div>
        </div>

        <div className="mt-3 flex flex-wrap gap-1.5 border-t pt-3" style={{ borderColor: 'var(--border)' }}>
          {categories.map((cat) => {
            const active = category === cat.name;
            return (
              <button
                key={cat.name}
                type="button"
                onClick={() => setCategory(cat.name)}
                className="inline-flex items-center gap-1 rounded-full border px-2.5 py-1 text-[11px] font-medium transition-colors cursor-pointer"
                style={{
                  backgroundColor: active ? 'var(--accent-soft)' : 'transparent',
                  borderColor: active ? 'var(--accent)' : 'var(--border)',
                  color: active ? 'var(--accent)' : 'var(--ink-secondary)',
                }}
              >
                <span>{cat.name}</span>
                <span className="font-mono-tech text-[9.5px] opacity-70 tabular-nums">{cat.count}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* 3-Column metallic project card deck */}
      {filtered.length === 0 ? (
        <div className="apple-glass rounded-[22px] px-6 py-16 text-center">
          <p className="text-[15px] font-medium" style={{ color: 'var(--ink)' }}>
            No projects match your filter.
          </p>
          <button
            type="button"
            onClick={() => {
              setQuery('');
              setCategory('All');
              setScope('all');
            }}
            className="editorial-link mt-3 text-[13px] font-medium cursor-pointer"
          >
            Reset filters
          </button>
        </div>
      ) : (
        <motion.div layout className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((project, idx) => (
            <motion.div
              key={project.title}
              layout
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.28, delay: Math.min(idx * 0.02, 0.22), ease: [0.22, 1, 0.36, 1] }}
            >
              <AmexProjectCard
                project={project}
                index={PROJECTS.findIndex((p) => p.title === project.title)}
                totalCount={PROJECTS.length}
                onSelect={onOpenProject}
              />
            </motion.div>
          ))}
        </motion.div>
      )}
    </section>
  );
}
