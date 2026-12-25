import { buildWhatsAppUrl, DEFAULT_WHATSAPP_NUMBER } from './whatsapp.ts';

export interface AnswerLiveLink {
  label: string;
  url: string;
}

export interface AnswerProjectRecord {
  title: string;
  category: string;
  featured: boolean;
  repo: string | null;
  problem: string;
  solution: string;
  highlights: string[];
  code_url: string | null;
  live_links: AnswerLiveLink[];
  languages?: string[];
  readme_summary?: string;
  topics?: string[];
  flow?: string[];
}

export interface AnswerBundleMeta {
  totalRepositories: number;
  publicRepositories: number;
  privateRepositories: number;
  totalCodeFilesIncluded: number;
  totalLiveDeployments: number;
  totalPublicCodeProjects?: number;
  languages: { name: string; count: number }[];
}

export interface AnswerProfileInput {
  name?: string;
  role?: string;
  discipline?: string;
  collegeLabel?: string;
  cgpa?: string;
  email?: string;
  whatsapp?: string;
  githubUrl?: string;
  linkedinUrl?: string;
  summary?: string;
}

const STOP_WORDS = new Set([
  'what', 'tell', 'about', 'your', 'with', 'which', 'have', 'that', 'this',
  'best', 'project', 'projects', 'made', 'built', 'show', 'does', 'more',
  'from', 'how', 'work', 'works', 'can', 'you', 'the', 'and', 'for', 'are',
  'explain', 'give', 'please', 'bahi', 'bhai', 'mere', 'kya', 'hai',
]);

export function buildFallbackAnswer(
  question: string,
  profile: AnswerProfileInput,
  projects: AnswerProjectRecord[],
  bundleMeta: AnswerBundleMeta
): string {
  const q = question.toLowerCase().trim();
  const name = profile.name || 'Harish';
  const email = profile.email || 'sir21142@gmail.com';
  const whatsapp = profile.whatsapp || DEFAULT_WHATSAPP_NUMBER;
  const whatsappUrl = buildWhatsAppUrl(whatsapp, `Hi ${name}, I saw your portfolio and wanted to connect.`);
  const github = profile.githubUrl || 'https://github.com/harishharih932-stack';
  const cgpa = profile.cgpa || '7.6';
  const discipline = profile.discipline || 'Electronics & Communication Engineering';
  const college = profile.collegeLabel || 'my 5th semester undergraduate program';

  if (!q) {
    return `Go ahead and ask me about any project, my hardware or web stack, hackathons, or how to reach me on WhatsApp (${whatsapp}) or email (${email}).`;
  }

  if (/\b(hi|hello|hey|namaste|who are you|about yourself|intro|introduce)\b/.test(q)) {
    return `I'm ${name}, a 5th semester ${discipline} student and web developer. I've built ${projects.length} grouped projects across IoT, web apps, mobile tools, and applied AI (${bundleMeta.totalRepositories} repositories total, ${bundleMeta.totalLiveDeployments} live deployments), with 5 hackathon wins and 10 hardware prototypes.`;
  }

  if (/\b(whatsapp|wa\.me|phone|number|mobile|call|msg|message|dm|chat|text)\b/.test(q)) {
    return `You can message me directly on WhatsApp at ${whatsapp} (${whatsappUrl}) or email me at ${email}. I usually reply quickly for internships, freelance builds, and hackathon collaborations.`;
  }

  if (/\b(contact|email|reach|hire|intern|internship|collab|github|linkedin|available)\b/.test(q)) {
    return `You can reach me directly on WhatsApp at ${whatsapp} (${whatsappUrl}), email me at ${email}, or explore my code on GitHub at ${github}. I'm open to internships, collaborations, full-stack web roles, and hardware-software prototypes.`;
  }

  if (/\b(hackathon|hackathons|win|wins|award|awards|achievement|achievements|prize|competition)\b/.test(q)) {
    return `I've won 5 hackathons and attended 10 so far, including the Bharatiya Antariksh Hackathon 2026 (where I built ISRO Infrared Colorization). Alongside that, I've completed 10 hardware projects and maintain a ${cgpa} CGPA.`;
  }

  if (/\b(cgpa|gpa|grade|college|education|semester|study|branch|ece|degree)\b/.test(q)) {
    return `I'm currently in the 5th semester of ${discipline} (${college}), holding a ${cgpa} CGPA. Most of my time outside class goes into shipping web apps, ESP32 hardware builds, and applied AI prototypes.`;
  }

  if (/\b(live|deploy|deployment|deployments|hosted|vercel|site|sites|link|links|demo)\b/.test(q)) {
    const sample = projects
      .filter((p) => p.featured && p.live_links[0])
      .slice(0, 4)
      .map((p) => `${p.title} (${p.live_links[0].url})`)
      .join(', ');
    return `I have ${bundleMeta.totalLiveDeployments} verified live deployments across ${projects.length} grouped projects. A few highlights you can open right away: ${sample}. Check the Live tab for the complete list.`;
  }

  if (/\b(skill|skills|stack|tech|technology|technologies|language|languages|framework|tool|tools)\b/.test(q)) {
    const langs = bundleMeta.languages
      .map((l) => `${l.name} (${l.count} repos)`)
      .join(', ');
    return `Across my ${bundleMeta.totalRepositories} repositories, the main languages are ${langs}. Day to day I work with React, TypeScript, Python, Kotlin/Android, Supabase, ESP32, NodeMCU, Web Serial, Verilog, Groq, Ollama, Whisper, MediaPipe, and CAD/STL tooling.`;
  }

  if (/\b(embedded|hardware|iot|esp32|esp|sensor|firmware|serial|microcontroller)\b/.test(q)) {
    const iotProjects = projects
      .filter((p) => p.category === 'IoT' || /esp32|nodemcu|serial|hardware|sensor/i.test(`${p.title} ${p.solution}`))
      .slice(0, 4)
      .map((p) => `${p.title} — ${p.solution}`)
      .join(' ');
    return `For embedded and hardware roles, my strongest builds are ${iotProjects} Open any of those cards in the Projects tab to inspect the full 4-layer architecture and execution flow.`;
  }

  const tokens = q
    .replace(/[^a-z0-9\s-]/g, ' ')
    .split(/\s+/)
    .filter((t) => t.length > 2 && !STOP_WORDS.has(t));

  const scored = projects
    .map((p) => {
      const hay = [
        p.title,
        p.category,
        p.problem,
        p.solution,
        p.highlights.join(' '),
        (p.flow || []).join(' '),
        (p.languages || []).join(' '),
        (p.topics || []).join(' '),
        p.readme_summary || '',
        p.repo || '',
      ]
        .join(' ')
        .toLowerCase();

      let score = p.featured ? 0.5 : 0;
      for (const tok of tokens) {
        if (p.title.toLowerCase().includes(tok)) score += 6;
        else if (p.category.toLowerCase().includes(tok)) score += 4;
        else if (p.highlights.some((h) => h.toLowerCase().includes(tok))) score += 3;
        else if (hay.includes(tok)) score += 1.5;
      }
      if (/health|medical|lab|bio|pill|doctor|rx/.test(q) && p.category === 'Healthcare') score += 3;
      if (/game|car|webcam|gesture/.test(q) && p.category === 'Games') score += 3;
      if (/security|encrypt|steg|cipher/.test(q) && p.category === 'Security') score += 3;
      if (/ai|ml|llm|voice|speech|vision|ocr/.test(q) && /ai|vision|ml/i.test(p.category)) score += 2.5;
      return { project: p, score };
    })
    .filter((x) => x.score >= 2)
    .sort((a, b) => b.score - a.score)
    .slice(0, 3);

  if (scored.length > 0) {
    const top = scored[0].project;
    const liveNote = top.live_links[0] ? ` Live demo: ${top.live_links[0].url}.` : '';
    const codeNote = top.code_url ? ` Source: ${top.code_url}.` : '';
    const keyPoint = top.highlights[0] ? ` Key detail: ${top.highlights[0]}.` : '';
    if (scored.length === 1) {
      return `${top.title} — ${top.problem ? `${top.problem} ` : ''}${top.solution}${keyPoint}${liveNote}${codeNote}`;
    }
    const others = scored
      .slice(1)
      .map((s) => `${s.project.title} (${s.project.category})`)
      .join(' and ');
    return `The closest match is ${top.title}: ${top.solution}${keyPoint}${liveNote}${codeNote} Related builds in the same space include ${others} — open any card in Projects to view the full system architecture.`;
  }

  return `I've shipped ${projects.length} grouped projects across IoT, AI, Productivity, Healthcare, Apps, Security, and Developer Tools (${bundleMeta.totalLiveDeployments} live demos). Try asking about a specific project like SimpleESP, Truck Black Box, CHRONOS-X, IndiHost, or SlideForge — or ask for my hackathons, tech stack, or WhatsApp number (${whatsapp}).`;
}

export function buildCompactContext(
  profile: AnswerProfileInput,
  projects: AnswerProjectRecord[],
  bundleMeta: AnswerBundleMeta
): string {
  const whatsapp = profile.whatsapp || DEFAULT_WHATSAPP_NUMBER;
  const whatsappUrl = buildWhatsAppUrl(whatsapp);
  const featured = projects
    .filter((p) => p.featured)
    .map(
      (p) =>
        `- ${p.title} [${p.category}]: Problem: ${p.problem} | Solution: ${p.solution} | Highlights: ${p.highlights.join(', ')}${p.flow?.length ? ` | Flow: ${p.flow.join(' -> ')}` : ''}${p.live_links[0] ? ` | Live: ${p.live_links[0].url}` : ''}${p.code_url ? ` | Code: ${p.code_url}` : ''}`
    )
    .join('\n');

  const others = projects
    .filter((p) => !p.featured)
    .map(
      (p) =>
        `- ${p.title} [${p.category}]: ${p.solution}${p.live_links[0] ? ` (${p.live_links[0].url})` : ''}`
    )
    .join('\n');

  return [
    `Name: ${profile.name || 'Harish'}`,
    `Role: ${profile.role || 'Web Developer, 5th Semester'}`,
    `Discipline: ${profile.discipline || 'Electronics & Communication Engineering'}`,
    `College: ${profile.collegeLabel || 'Undergraduate Engineering Program (5th Semester)'}`,
    `CGPA: ${profile.cgpa || '7.6'}`,
    `Email: ${profile.email || 'sir21142@gmail.com'}`,
    `WhatsApp: ${whatsapp} (${whatsappUrl})`,
    `GitHub: ${profile.githubUrl || 'https://github.com/harishharih932-stack'}`,
    `Achievements: 5 hackathon wins, 10 hackathons attended (including Bharatiya Antariksh Hackathon 2026), 10 hardware projects, CGPA ${profile.cgpa || '7.6'}.`,
    `Repository Stats: ${bundleMeta.totalRepositories} GitHub repos (${bundleMeta.publicRepositories} public, ${bundleMeta.privateRepositories} private), ${bundleMeta.totalCodeFilesIncluded} source files, ${bundleMeta.totalLiveDeployments} live deployments.`,
    `Featured Projects:\n${featured}`,
    `Other Projects:\n${others}`,
  ].join('\n\n');
}
