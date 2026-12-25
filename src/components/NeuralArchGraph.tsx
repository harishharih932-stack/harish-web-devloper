import { useEffect, useMemo, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Info, Pause, Play } from 'lucide-react';
import type { Project } from '../types/project';
import { getArchitectureForProject, type ArchNode } from '../data/architectures';
import { BrowserCodeIcon, getNodeIcon } from '../utils/projectIcons';

interface NeuralArchGraphProps {
  project: Project;
}

type LayoutMode = 'radial-hub' | 'pipeline-flow' | 'layered-mesh' | 'split-fan';

interface PositionedNode extends ArchNode {
  x: number;
  y: number;
}

const SVG_W = 980;
const SVG_H = 340;

function pickLayoutMode(project: Project): LayoutMode {
  const t = project.title.toLowerCase();
  if (
    t.includes('truck') ||
    t.includes('simpleesp') ||
    t.includes('women safety') ||
    t.includes('caresaathi') ||
    t.includes('sentinel') ||
    t.includes('peek')
  ) {
    return 'radial-hub';
  }
  if (
    t.includes('chronos') ||
    t.includes('groqedit') ||
    t.includes('indihost') ||
    t.includes('pearl') ||
    t.includes('isro') ||
    t.includes('cipher') ||
    t.includes('prescription') ||
    t.includes('sd card')
  ) {
    return 'pipeline-flow';
  }
  if (
    t.includes('talentrank') ||
    t.includes('slideforge') ||
    t.includes('docforge') ||
    t.includes('shahi') ||
    t.includes('xerox') ||
    t.includes('paid folder')
  ) {
    return 'layered-mesh';
  }
  if (
    t.includes('tunes') ||
    t.includes('roopantar') ||
    t.includes('github') ||
    t.includes('codetoexe') ||
    t.includes('air drive') ||
    t.includes('pathfinder')
  ) {
    return 'split-fan';
  }
  const modes: LayoutMode[] = ['pipeline-flow', 'radial-hub', 'split-fan', 'layered-mesh'];
  let hash = 0;
  for (let i = 0; i < project.title.length; i++) {
    hash = (hash * 31 + project.title.charCodeAt(i)) | 0;
  }
  return modes[Math.abs(hash) % modes.length];
}

const LAYOUT_LABELS: Record<LayoutMode, string> = {
  'radial-hub': 'Hub & Spoke Architecture',
  'pipeline-flow': 'Signal Pipeline Architecture',
  'layered-mesh': 'Layered System Mesh',
  'split-fan': 'Fan-Out Service Topology',
};

function computeNodePositions(nodes: ArchNode[], mode: LayoutMode): PositionedNode[] {
  const n = nodes.length;
  if (n === 0) return [];

  if (mode === 'radial-hub') {
    const hub =
      nodes.find((x) => x.isCritical && x.layer === 2) ||
      nodes.find((x) => x.isCritical && x.layer === 1) ||
      nodes[Math.floor(n / 2)];
    const cx = SVG_W / 2;
    const cy = SVG_H / 2 - 4;
    const leftNodes = nodes.filter((x) => x.id !== hub.id && x.layer <= 1);
    const rightNodes = nodes.filter((x) => x.id !== hub.id && x.layer >= 2);
    const result: PositionedNode[] = [{ ...hub, x: cx, y: cy }];

    const placeArc = (list: ArchNode[], side: 'left' | 'right') => {
      const count = list.length;
      if (count === 0) return;
      const rx = 330;
      const ry = 118;
      list.forEach((item, idx) => {
        const t = count === 1 ? 0 : (idx / (count - 1)) * 2 - 1;
        const angle = side === 'left' ? Math.PI - t * 0.88 : t * 0.88;
        result.push({
          ...item,
          x: cx + Math.cos(angle) * rx,
          y: cy + Math.sin(angle) * ry,
        });
      });
    };
    placeArc(leftNodes, 'left');
    placeArc(rightNodes, 'right');
    return result;
  }

  if (mode === 'pipeline-flow') {
    const padX = 92;
    const usableW = SVG_W - padX * 2;
    const sorted = [...nodes].sort((a, b) => a.layer - b.layer);
    return sorted.map((node, idx) => {
      const x = sorted.length === 1 ? SVG_W / 2 : padX + (idx / (sorted.length - 1)) * usableW;
      const wave = idx % 2 === 0 ? -48 : 42;
      return { ...node, x, y: SVG_H / 2 + wave };
    });
  }

  if (mode === 'split-fan') {
    const left = nodes.filter((x) => x.layer === 0);
    const mid = nodes.filter((x) => x.layer === 1 || x.layer === 2);
    const right = nodes.filter((x) => x.layer === 3);
    const result: PositionedNode[] = [];
    const placeCol = (list: ArchNode[], x: number, spread: number) => {
      list.forEach((item, idx) => {
        const y =
          list.length === 1
            ? SVG_H / 2 - 6
            : SVG_H / 2 - 6 + (idx / (list.length - 1) - 0.5) * spread;
        result.push({ ...item, x, y });
      });
    };
    placeCol(left, 138, Math.min(198, left.length * 96));
    placeCol(mid, SVG_W / 2, Math.min(212, mid.length * 92));
    placeCol(right, SVG_W - 138, Math.min(198, right.length * 96));
    return result;
  }

  // layered-mesh with clean balanced spacing
  const xs = [128, 370, 610, 852];
  const groups: ArchNode[][] = [[], [], [], []];
  for (const node of nodes) {
    groups[Math.max(0, Math.min(3, node.layer))].push(node);
  }
  const result: PositionedNode[] = [];
  groups.forEach((group, lIdx) => {
    const count = group.length;
    if (!count) return;
    group.forEach((item, idx) => {
      const y = count === 1 ? SVG_H / 2 - 6 : 68 + (idx / (count - 1)) * (SVG_H - 148);
      result.push({ ...item, x: xs[lIdx], y });
    });
  });
  return result;
}

export default function NeuralArchGraph({ project }: NeuralArchGraphProps) {
  const arch = useMemo(() => getArchitectureForProject(project), [project]);
  const mode = useMemo(() => pickLayoutMode(project), [project]);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const [autoTrace, setAutoTrace] = useState<boolean>(false);
  const [traceIdx, setTraceIdx] = useState<number>(0);

  const positionedNodes = useMemo(() => computeNodePositions(arch.nodes, mode), [arch.nodes, mode]);
  const nodeMap = useMemo(() => new Map(positionedNodes.map((n) => [n.id, n])), [positionedNodes]);

  useEffect(() => {
    setSelectedId(null);
    setHoveredId(null);
    setAutoTrace(false);
    setTraceIdx(0);
  }, [project.title]);

  useEffect(() => {
    if (!autoTrace || positionedNodes.length === 0) return;
    const t = window.setInterval(() => {
      setTraceIdx((prev) => (prev + 1) % positionedNodes.length);
    }, 1600);
    return () => window.clearInterval(t);
  }, [autoTrace, positionedNodes.length]);

  const activeId = hoveredId ?? selectedId ?? (autoTrace ? positionedNodes[traceIdx]?.id ?? null : null);
  const activeNode =
    (activeId ? nodeMap.get(activeId) : null) ||
    positionedNodes.find((n) => n.isCritical) ||
    positionedNodes[0] ||
    null;

  const connectedEdges = useMemo(() => {
    if (!activeId) return null;
    const set = new Set<string>();
    for (const e of arch.edges) {
      if (e.from === activeId || e.to === activeId) {
        set.add(`${e.from}->${e.to}`);
      }
    }
    return set;
  }, [activeId, arch.edges]);

  const filterId = `arch-glow-${project.title.replace(/\W+/g, '')}`;

  return (
    <div
      className="overflow-hidden rounded-[20px] border"
      style={{ borderColor: 'var(--border)', backgroundColor: 'var(--surface)' }}
    >
      {/* Clean compact toolbar */}
      <div
        className="flex flex-wrap items-center justify-between gap-2.5 border-b px-4 py-2.5"
        style={{ borderColor: 'var(--border)' }}
      >
        <div className="flex flex-wrap items-center gap-2 min-w-0">
          <span className="h-1.5 w-1.5 rounded-full shrink-0" style={{ backgroundColor: 'var(--accent)' }} />
          <span className="font-mono-tech text-[9.5px] font-medium uppercase tracking-[0.12em]" style={{ color: 'var(--accent)' }}>
            {LAYOUT_LABELS[mode]}
          </span>
          <span className="hidden text-[11px] sm:inline" style={{ color: 'var(--ink-muted)' }}>
            · Click or hover any node
          </span>
        </div>

        <button
          type="button"
          onClick={() => {
            setSelectedId(null);
            setAutoTrace((prev) => !prev);
          }}
          className="inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 font-mono-tech text-[9.5px] uppercase tracking-[0.08em] cursor-pointer transition-colors"
          style={{
            borderColor: autoTrace ? 'var(--accent)' : 'var(--border)',
            backgroundColor: autoTrace ? 'var(--accent-soft)' : 'var(--paper)',
            color: autoTrace ? 'var(--accent)' : 'var(--ink-secondary)',
          }}
        >
          {autoTrace ? <Pause className="h-2.5 w-2.5" /> : <Play className="h-2.5 w-2.5" />}
          {autoTrace ? 'Tracing' : 'Animate Flow'}
        </button>
      </div>

      {/* Compact, crisp Icon-Based Architecture Canvas */}
      <div className="neural-canvas arch-scroll relative overflow-x-auto px-3 py-4">
        <div className="relative mx-auto min-w-[700px]" style={{ maxWidth: 980 }}>
          <svg
            viewBox={`0 0 ${SVG_W} ${SVG_H}`}
            className="block w-full h-auto select-none"
            aria-label={`System architecture diagram for ${project.title}`}
          >
            <defs>
              <filter id={filterId} x="-50%" y="-50%" width="200%" height="200%">
                <feGaussianBlur stdDeviation="2.4" result="blur" />
                <feMerge>
                  <feMergeNode in="blur" />
                  <feMergeNode in="SourceGraphic" />
                </feMerge>
              </filter>
            </defs>

            {mode === 'radial-hub' && (
              <>
                <ellipse
                  cx={SVG_W / 2}
                  cy={SVG_H / 2 - 4}
                  rx="330"
                  ry="118"
                  fill="none"
                  stroke="var(--border)"
                  strokeWidth="1"
                  strokeDasharray="4 7"
                />
                <circle
                  cx={SVG_W / 2}
                  cy={SVG_H / 2 - 4}
                  r="68"
                  fill="none"
                  stroke="var(--gold-line)"
                  strokeWidth="1"
                  strokeDasharray="3 6"
                  opacity="0.7"
                />
              </>
            )}

            {/* Clean flowing animated edges (protocol labels appear ONLY on focused links to keep canvas airy!) */}
            {arch.edges.map((edge, idx) => {
              const from = nodeMap.get(edge.from);
              const to = nodeMap.get(edge.to);
              if (!from || !to) return null;

              const dx = (to.x - from.x) * 0.45;
              const dy = mode === 'pipeline-flow' ? (idx % 2 === 0 ? -22 : 22) : 0;
              const pathD =
                mode === 'radial-hub'
                  ? `M ${from.x} ${from.y} Q ${(from.x + to.x) / 2} ${(from.y + to.y) / 2 - 20}, ${to.x} ${to.y}`
                  : `M ${from.x} ${from.y} C ${from.x + dx} ${from.y + dy}, ${to.x - dx} ${to.y - dy}, ${to.x} ${to.y}`;
              const edgeKey = `${edge.from}->${edge.to}`;
              const isFocus = Boolean(connectedEdges && connectedEdges.has(edgeKey));
              const dimmed = Boolean(connectedEdges && !isFocus);
              const midX = (from.x + to.x) / 2;
              const midY = (from.y + to.y) / 2 - (mode === 'radial-hub' ? 10 : 0);

              return (
                <g key={edgeKey} style={{ opacity: dimmed ? 0.14 : 1, transition: 'opacity 200ms ease' }}>
                  <path
                    d={pathD}
                    fill="none"
                    stroke={isFocus ? 'var(--accent)' : 'var(--trace-base)'}
                    strokeWidth={isFocus ? 2.2 : 1.3}
                  />
                  <path
                    d={pathD}
                    fill="none"
                    stroke="var(--accent)"
                    strokeWidth={isFocus ? 2.2 : 1.15}
                    className="synapse-active"
                    opacity={isFocus ? 0.95 : 0.45}
                  />
                  <circle r={isFocus ? 3.8 : 2.5} fill="var(--accent)" filter={`url(#${filterId})`}>
                    <animateMotion
                      dur={`${isFocus ? 1.55 : 2.8 + (idx % 3) * 0.45}s`}
                      repeatCount="indefinite"
                      path={pathD}
                      begin={`${(idx * 0.36) % 2.2}s`}
                    />
                  </circle>
                  {edge.label && isFocus && (
                    <g>
                      <rect
                        x={midX - edge.label.length * 3.1 - 7}
                        y={midY - 8.5}
                        width={edge.label.length * 6.2 + 14}
                        height={16}
                        rx={8}
                        fill="var(--surface-strong)"
                        stroke="var(--accent)"
                        strokeWidth="0.9"
                      />
                      <text
                        x={midX}
                        y={midY + 2.8}
                        textAnchor="middle"
                        fill="var(--accent)"
                        fontSize="9"
                        fontWeight="500"
                        fontFamily="IBM Plex Mono, monospace"
                      >
                        {edge.label}
                      </text>
                    </g>
                  )}
                </g>
              );
            })}
          </svg>

          {/* Clean compact icon nodes */}
          {positionedNodes.map((node) => {
            const leftPct = (node.x / SVG_W) * 100;
            const topPct = (node.y / SVG_H) * 100;
            const isFocus = activeId === node.id;
            const isCenterHub = mode === 'radial-hub' && Math.abs(node.x - SVG_W / 2) < 8;
            const iconKey = getNodeIcon(node.label, node.sublabel, node.protocol);
            const sizeCls = isCenterHub ? 'h-14 w-14 rounded-[15px]' : 'h-11 w-11 rounded-[12px]';

            return (
              <div
                key={node.id}
                style={{ left: `${leftPct}%`, top: `${topPct}%` }}
                className="absolute -translate-x-1/2 -translate-y-1/2 flex flex-col items-center"
              >
                <motion.button
                  type="button"
                  onClick={() => {
                    setAutoTrace(false);
                    setSelectedId((prev) => (prev === node.id ? null : node.id));
                  }}
                  onMouseEnter={() => setHoveredId(node.id)}
                  onMouseLeave={() => setHoveredId(null)}
                  whileHover={{ scale: 1.08 }}
                  whileTap={{ scale: 0.94 }}
                  className={`flex ${sizeCls} items-center justify-center border transition-colors cursor-pointer`}
                  style={{
                    backgroundColor: isFocus
                      ? 'var(--ink)'
                      : node.isCritical
                        ? 'var(--accent-soft)'
                        : 'var(--surface-strong)',
                    borderColor: isFocus || node.isCritical ? 'var(--accent)' : 'var(--border-strong)',
                    color: isFocus ? 'var(--bg)' : node.isCritical ? 'var(--accent)' : 'var(--ink)',
                    boxShadow: isFocus
                      ? '0 10px 24px rgba(0,0,0,0.2), 0 0 0 3px var(--accent-soft)'
                      : '0 4px 12px rgba(0,0,0,0.06)',
                  }}
                  aria-label={`${node.label}: ${node.sublabel}`}
                >
                  {iconKey === 'browser-code' ? (
                    <BrowserCodeIcon className={isCenterHub ? 'h-6 w-6' : 'h-5 w-5'} />
                  ) : (
                    (() => {
                      const LucideNode = iconKey;
                      return <LucideNode className={isCenterHub ? 'h-5 w-5' : 'h-4 w-4'} strokeWidth={1.75} />;
                    })()
                  )}
                </motion.button>
                <span
                  className="mt-1.5 max-w-[126px] truncate rounded px-1.5 py-0.5 text-center text-[10px] font-medium leading-tight"
                  style={{
                    color: isFocus ? 'var(--accent)' : 'var(--ink)',
                    backgroundColor: 'var(--surface-strong)',
                    border: '1px solid var(--border)',
                  }}
                >
                  {node.label}
                </span>
              </div>
            );
          })}
        </div>
      </div>

      {/* Compact Inspector Bar directly BELOW diagram (no raw file paths!) */}
      <div
        className="border-t px-4 py-3 sm:px-5"
        style={{ borderColor: 'var(--border)', backgroundColor: 'var(--paper)' }}
      >
        <AnimatePresence mode="wait">
          {activeNode && (
            <motion.div
              key={activeNode.id}
              initial={{ opacity: 0, y: 3 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -3 }}
              transition={{ duration: 0.14 }}
            >
              <div className="flex flex-wrap items-center gap-2">
                <span
                  className="font-mono-tech text-[9.5px] font-medium uppercase tracking-[0.12em]"
                  style={{ color: 'var(--accent)' }}
                >
                  Layer 0{activeNode.layer + 1} · {arch.layerTitles[activeNode.layer]}
                </span>
                <span style={{ color: 'var(--border-strong)' }}>·</span>
                <span className="text-[12.5px] font-semibold" style={{ color: 'var(--ink)' }}>
                  {activeNode.label}
                </span>
                {activeNode.protocol && (
                  <span
                    className="rounded-full border px-2 py-0.5 font-mono-tech text-[9.5px]"
                    style={{ borderColor: 'var(--gold-line)', color: 'var(--ink-secondary)', backgroundColor: 'var(--surface)' }}
                  >
                    {activeNode.protocol}
                  </span>
                )}
              </div>
              <p className="mt-1 text-[12px] leading-[1.58]" style={{ color: 'var(--ink-secondary)' }}>
                {activeNode.detail}
              </p>
            </motion.div>
          )}
        </AnimatePresence>

        <div
          className="mt-2.5 flex items-start gap-2 border-t pt-2.5 text-[11.5px] leading-[1.55]"
          style={{ borderColor: 'var(--border)', color: 'var(--ink-muted)' }}
        >
          <Info className="mt-0.5 h-3.5 w-3.5 shrink-0" style={{ color: 'var(--accent)' }} />
          <span>{arch.engineeringNote}</span>
        </div>
      </div>
    </div>
  );
}
