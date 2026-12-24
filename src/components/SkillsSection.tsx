import { useMemo, useState } from 'react';
import { ArrowUpRight } from 'lucide-react';
import { getProjectsForSkill, SKILL_GROUPS, SKILLS } from '../data/profile';
import type { Project, SkillEntry } from '../types/project';

interface SkillsSectionProps {
  onOpenProject: (project: Project) => void;
}

export default function SkillsSection({ onOpenProject }: SkillsSectionProps) {
  const [selectedSkill, setSelectedSkill] = useState<SkillEntry>(SKILLS[0]);
  const matchingProjects = useMemo(() => getProjectsForSkill(selectedSkill), [selectedSkill]);

  const skillCounts = useMemo(() => {
    const map = new Map<string, number>();
    for (const skill of SKILLS) {
      map.set(skill.name, getProjectsForSkill(skill).length);
    }
    return map;
  }, []);

  return (
    <div className="mx-auto max-w-[1160px] px-4 pt-4 pb-12 sm:px-6">
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:col-span-7">
          {SKILL_GROUPS.map((group) => {
            const items = SKILLS.filter((s) => s.group === group);
            return (
              <div key={group} className="apple-glass rounded-[20px] p-5">
                <p className="mb-3 font-mono-tech text-[9.5px] font-medium uppercase tracking-[0.14em]" style={{ color: 'var(--accent)' }}>
                  {group}
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {items.map((skill) => {
                    const active = selectedSkill.name === skill.name;
                    const count = skillCounts.get(skill.name) || 0;
                    return (
                      <button
                        key={skill.name}
                        type="button"
                        onClick={() => setSelectedSkill(skill)}
                        className="inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-[12px] font-medium transition-colors cursor-pointer"
                        style={{
                          backgroundColor: active ? 'var(--ink)' : 'var(--paper)',
                          borderColor: active ? 'var(--ink)' : 'var(--border)',
                          color: active ? 'var(--bg)' : 'var(--ink)',
                        }}
                      >
                        <span>{skill.name}</span>
                        <span className="font-mono-tech text-[9.5px] opacity-65 tabular-nums">{count}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>

        <div className="lg:col-span-5">
          <div className="apple-glass rounded-[20px] p-5">
            <div className="flex items-baseline justify-between gap-2">
              <div>
                <p className="font-mono-tech text-[9.5px] uppercase tracking-[0.12em]" style={{ color: 'var(--ink-muted)' }}>
                  {selectedSkill.group}
                </p>
                <h3 className="mt-0.5 text-[1.4rem] font-semibold tracking-[-0.02em]" style={{ color: 'var(--accent)' }}>
                  {selectedSkill.name}
                </h3>
              </div>
              <span className="font-mono-tech text-[10.5px] tabular-nums" style={{ color: 'var(--ink-muted)' }}>
                {matchingProjects.length} matches
              </span>
            </div>

            <div className="arch-scroll mt-4 max-h-[300px] space-y-2.5 overflow-y-auto pr-1">
              {matchingProjects.map((project) => (
                <button
                  key={project.title}
                  type="button"
                  onClick={() => onOpenProject(project)}
                  className="flex w-full items-center justify-between gap-3 rounded-xl border p-3 text-left transition-colors cursor-pointer hover:border-[var(--accent)]"
                  style={{ backgroundColor: 'var(--paper)', borderColor: 'var(--border)' }}
                >
                  <div className="min-w-0">
                    <p className="truncate text-[13px] font-semibold" style={{ color: 'var(--ink)' }}>
                      {project.title}
                    </p>
                    <p className="truncate text-[11px]" style={{ color: 'var(--ink-secondary)' }}>
                      {project.solution}
                    </p>
                  </div>
                  <ArrowUpRight className="h-3.5 w-3.5 shrink-0" style={{ color: 'var(--accent)' }} />
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
