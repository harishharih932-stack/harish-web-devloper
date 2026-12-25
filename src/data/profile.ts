import type { AchievementItem, BundleMeta, Project, SkillEntry } from '../types/project';
import rawProjects from './projects.json';
import rawBundleMeta from './bundleMeta.json';

export const PROJECTS: Project[] = rawProjects as Project[];
export const BUNDLE_META: BundleMeta = rawBundleMeta as BundleMeta;

export const FEATURED_PROJECTS: Project[] = PROJECTS.filter((p) => p.featured);
export const ARCHIVE_PROJECTS: Project[] = PROJECTS.filter((p) => !p.featured);

export const TOTAL_LIVE_DEPLOYMENTS: number = BUNDLE_META.totalLiveDeployments;
export const TOTAL_PUBLIC_REPOS: number = BUNDLE_META.totalPublicCodeProjects;

export const PROFILE = {
  name: 'Harish',
  role: 'Web Developer · 5th Semester',
  discipline: 'Electronics & Communication Engineering',
  collegeLabel: 'Undergraduate Engineering Program (5th Semester)',
  cgpa: '7.6',
  email: 'sir21142@gmail.com',
  whatsapp: '9980925121',
  githubUrl: 'https://github.com/harishharih932-stack',
  githubHandle: 'github.com/harishharih932-stack',
  linkedinUrl: null as string | null,
  summary:
    'Building web applications, ESP32 hardware firmware, browser-native developer tools, and applied AI systems — distilled from 173 repositories and 4,839 source files into working deployments.',
};

export const ACHIEVEMENTS: AchievementItem[] = [
  {
    value: 5,
    label: 'Hackathon Wins',
    detail: 'Awarded across competitive engineering and software builds.',
  },
  {
    value: 10,
    label: 'Hackathons Attended',
    detail: 'Rapid prototyping sprints including Bharatiya Antariksh Hackathon 2026.',
  },
  {
    value: 10,
    label: 'Hardware Projects',
    detail: 'ESP32 firmware, sensor telemetry dashboards, and physical prototypes.',
  },
  {
    value: 7.6,
    decimals: 1,
    label: 'Current CGPA',
    detail: 'Academic standing in 5th semester Electronics & Communication Engineering.',
  },
];

export const SKILLS: SkillEntry[] = [
  { name: 'ESP32', group: 'Embedded & IoT', matchTerms: ['esp32'] },
  { name: 'NodeMCU', group: 'Embedded & IoT', matchTerms: ['nodemcu'] },
  { name: 'Web Serial', group: 'Embedded & IoT', matchTerms: ['web serial', 'usb serial'] },
  { name: 'Verilog', group: 'Embedded & IoT', matchTerms: ['verilog'] },
  { name: 'Bluetooth', group: 'Embedded & IoT', matchTerms: ['bluetooth'] },
  { name: 'Rice Coding', group: 'Embedded & IoT', matchTerms: ['rice'] },
  { name: 'Groq AI', group: 'AI & Vision', matchTerms: ['groq'] },
  { name: 'Ollama', group: 'AI & Vision', matchTerms: ['ollama'] },
  { name: 'Whisper', group: 'AI & Vision', matchTerms: ['whisper'] },
  { name: 'MediaPipe', group: 'AI & Vision', matchTerms: ['mediapipe'] },
  { name: 'InstantID', group: 'AI & Vision', matchTerms: ['instantid'] },
  { name: 'Replicate', group: 'AI & Vision', matchTerms: ['replicate'] },
  { name: 'OCR', group: 'AI & Vision', matchTerms: ['ocr'] },
  { name: 'React', group: 'Web & Software', matchTerms: ['react'] },
  { name: 'TypeScript', group: 'Web & Software', matchTerms: ['typescript'] },
  { name: 'Python', group: 'Web & Software', matchTerms: ['python'] },
  { name: 'Kotlin', group: 'Web & Software', matchTerms: ['kotlin'] },
  { name: 'Android', group: 'Web & Software', matchTerms: ['android'] },
  { name: 'Supabase', group: 'Web & Software', matchTerms: ['supabase'] },
  { name: 'Telegram', group: 'Web & Software', matchTerms: ['telegram'] },
  { name: 'GitHub API', group: 'Engineering & Tools', matchTerms: ['github api'] },
  { name: 'CAD & STL', group: 'Engineering & Tools', matchTerms: ['cad', 'stl'] },
  { name: 'Steganography', group: 'Engineering & Tools', matchTerms: ['steganography'] },
  { name: 'PPTX & PDF', group: 'Engineering & Tools', matchTerms: ['pptx', 'pdf'] },
  { name: 'DSA', group: 'Engineering & Tools', matchTerms: ['dsa', 'dijkstra'] },
];

export function getProjectsForSkill(skill: SkillEntry): Project[] {
  return PROJECTS.filter((project) => {
    const haystack = [
      project.title,
      project.category,
      project.problem,
      project.solution,
      project.highlights.join(' '),
      (project.flow || []).join(' '),
      (project.languages || []).join(' '),
      (project.topics || []).join(' '),
    ]
      .join(' ')
      .toLowerCase();

    return skill.matchTerms.some((term) => haystack.includes(term.toLowerCase()));
  });
}

export const SKILL_GROUPS: SkillEntry['group'][] = [
  'Embedded & IoT',
  'AI & Vision',
  'Web & Software',
  'Engineering & Tools',
];
