import 'dotenv/config';
import express from 'express';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

interface LiveLink {
  label: string;
  url: string;
}

interface ProjectRecord {
  title: string;
  category: string;
  featured: boolean;
  repo: string | null;
  problem: string;
  solution: string;
  highlights: string[];
  code_url: string | null;
  live_links: LiveLink[];
  languages?: string[];
  readme_summary?: string;
  key_files?: string[];
}

interface ProfileInput {
  name?: string;
  role?: string;
  discipline?: string;
  collegeLabel?: string;
  cgpa?: string;
  email?: string;
  githubUrl?: string;
  summary?: string;
}

const projectsPath = path.join(__dirname, 'src', 'data', 'projects.json');
const metaPath = path.join(__dirname, 'src', 'data', 'bundleMeta.json');

const projects: ProjectRecord[] = JSON.parse(fs.readFileSync(projectsPath, 'utf8'));
const bundleMeta = JSON.parse(fs.readFileSync(metaPath, 'utf8'));

function buildFallbackAnswer(question: string, profile: ProfileInput): string {
  const q = question.toLowerCase().trim();
  const name = profile.name || 'Harish';
  const email = profile.email || 'sir21142@gmail.com';
  const github = profile.githubUrl || 'https://github.com/harishharih932-stack';
  const cgpa = profile.cgpa || '7.6';
  const discipline = profile.discipline || 'Electronics & Communication Engineering';
  const college = profile.collegeLabel || 'my 5th semester undergraduate program';

  if (!q) {
    return `Go ahead and ask me about any project, my hardware or web stack, hackathons, or how to reach me.`;
  }

  if (/\b(hi|hello|hey|namaste|who are you|about yourself|intro)\b/.test(q)) {
    return `I'm ${name}, a 5th semester ${discipline} student and web developer. I've built ${projects.length} grouped projects across IoT, web tools, mobile apps, and applied AI (${bundleMeta.totalRepositories} repositories total, ${bundleMeta.totalLiveDeployments} live deployments), with 5 hackathon wins and 10 hardware prototypes.`;
  }

  if (/\b(contact|email|reach|hire|intern|internship|collab|github|linkedin|phone|available)\b/.test(q)) {
    return `You can reach me directly at ${email} or check my repositories at ${github}. I'm open to internships, hackathon collaborations, full-stack web roles, and hardware-software prototypes.`;
  }

  if (/\b(hackathon|hackathons|win|wins|award|awards|achievement|achievements|prize|competition)\b/.test(q)) {
    return `I've won 5 hackathons and attended 10 so far, including the Bharatiya Antariksh Hackathon 2026 (where I built ISRO Infrared Colorization). Alongside that, I've completed 10 hardware projects and maintain a ${cgpa} CGPA.`;
  }

  if (/\b(cgpa|gpa|grade|college|education|semester|study|branch|ece|degree)\b/.test(q)) {
    return `I'm currently in the 5th semester of ${discipline} (${college}), holding a ${cgpa} CGPA. Most of my time outside class goes into shipping web apps, ESP32 hardware builds, and applied AI prototypes.`;
  }

  if (/\b(skill|skills|stack|tech|technology|technologies|language|languages|framework|tool|tools)\b/.test(q)) {
    const langs = (bundleMeta.languages as { name: string; count: number }[])
      .map((l) => `${l.name} (${l.count} repos)`)
      .join(', ');
    return `Across my ${bundleMeta.totalRepositories} repositories, the main languages are ${langs}. Day to day I work with React, TypeScript, Python, Kotlin/Android, Supabase, ESP32, NodeMCU, Web Serial, Verilog, Groq, Ollama, Whisper, MediaPipe, and CAD/STL tooling.`;
  }

  // Score projects against the question
  const tokens = q
    .replace(/[^a-z0-9\s-]/g, ' ')
    .split(/\s+/)
    .filter((t) => t.length > 2 && !['what', 'tell', 'about', 'your', 'with', 'which', 'have', 'that', 'this', 'best', 'project', 'projects', 'made', 'built', 'show', 'does', 'more', 'from'].includes(t));

  const scored = projects
    .map((p) => {
      const hay = [
        p.title,
        p.category,
        p.problem,
        p.solution,
        p.highlights.join(' '),
        (p.languages || []).join(' '),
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
      if (/iot|hardware|esp|sensor|truck|serial/.test(q) && p.category === 'IoT') score += 3;
      if (/health|medical|lab|bio|pill|doctor|rx/.test(q) && p.category === 'Healthcare') score += 3;
      if (/game|car|webcam|gesture/.test(q) && p.category === 'Games') score += 3;
      if (/security|encrypt|steg|cipher/.test(q) && p.category === 'Security') score += 3;
      return { project: p, score };
    })
    .filter((x) => x.score >= 2)
    .sort((a, b) => b.score - a.score)
    .slice(0, 3);

  if (scored.length > 0) {
    const top = scored[0].project;
    const liveNote = top.live_links[0] ? ` Live demo: ${top.live_links[0].url}.` : '';
    const codeNote = top.code_url ? ` Code: ${top.code_url}.` : '';
    if (scored.length === 1) {
      return `${top.title} — ${top.problem ? `it tackles the problem where ${top.problem.toLowerCase()}. ` : ''}${top.solution}.${liveNote}${codeNote}`;
    }
    const others = scored
      .slice(1)
      .map((s) => `${s.project.title} (${s.project.category})`)
      .join(' and ');
    return `The closest match is ${top.title}: ${top.solution}.${liveNote}${codeNote} I also built ${others} in the same space — scroll up or open the case study to see the full breakdown and architecture.`;
  }

  return `I've shipped ${projects.length} grouped projects across IoT, AI, Productivity, Healthcare, Apps, Security, and Developer Tools (${bundleMeta.totalLiveDeployments} live demos). Try asking about a specific project like SimpleESP, Truck Black Box, CHRONOS-X, IndiHost, SlideForge, or ask about my hackathons, stack, or contact details.`;
}

function buildCompactContext(profile: ProfileInput): string {
  const featured = projects
    .filter((p) => p.featured)
    .map(
      (p) =>
        `- ${p.title} [${p.category}]: Problem: ${p.problem} | Solution: ${p.solution} | Highlights: ${p.highlights.join(', ')}${p.live_links[0] ? ` | Live: ${p.live_links[0].url}` : ''}${p.code_url ? ` | Code: ${p.code_url}` : ''}`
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
    `GitHub: ${profile.githubUrl || 'https://github.com/harishharih932-stack'}`,
    `Achievements: 5 hackathon wins, 10 hackathons attended (including Bharatiya Antariksh Hackathon 2026), 10 hardware projects, CGPA ${profile.cgpa || '7.6'}.`,
    `Repository Stats: ${bundleMeta.totalRepositories} GitHub repos (${bundleMeta.publicRepositories} public, ${bundleMeta.privateRepositories} private), ${bundleMeta.totalCodeFilesIncluded} source files, ${bundleMeta.totalLiveDeployments} live deployments.`,
    `Featured Projects:\n${featured}`,
    `Other Projects:\n${others}`,
  ].join('\n\n');
}

const app = express();
app.use(express.json({ limit: '1mb' }));

app.post('/api/ask', async (req, res) => {
  try {
    const question = typeof req.body?.question === 'string' ? req.body.question.trim().slice(0, 600) : '';
    const profile: ProfileInput =
      req.body?.profile && typeof req.body.profile === 'object' ? req.body.profile : {};

    if (!question) {
      res.status(400).json({ error: 'Please enter a question.' });
      return;
    }

    const groqKey = process.env.GROQ_API_KEY?.trim();
    if (!groqKey) {
      res.json({ answer: buildFallbackAnswer(question, profile) });
      return;
    }

    const systemPrompt = [
      `You are ${profile.name || 'Harish'}, speaking directly in first person ("I", "my") to someone visiting your portfolio.`,
      `Sound natural, calm, humble, sharp, and human — like a strong engineering student replying to a recruiter or collaborator. Never say you are an AI, assistant, chatbot, bot, or language model, and never mention Groq, prompts, or context windows.`,
      `Answer concisely in 2 to 4 clear plain-text sentences. Stick strictly to the facts below; never invent links, numbers, internships, or colleges not listed.`,
      `If asked something outside this portfolio, briefly say you'd be glad to discuss it over email at ${profile.email || 'sir21142@gmail.com'}.`,
      '',
      buildCompactContext(profile),
    ].join('\n');

    const response = await fetch('https://api.groq.com/openai/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${groqKey}`,
      },
      body: JSON.stringify({
        model: 'llama-3.3-70b-versatile',
        messages: [
          { role: 'system', content: systemPrompt },
          { role: 'user', content: question },
        ],
        temperature: 0.45,
        max_tokens: 280,
      }),
    });

    if (!response.ok) {
      res.json({ answer: buildFallbackAnswer(question, profile) });
      return;
    }

    const data = (await response.json()) as {
      choices?: { message?: { content?: string } }[];
    };
    const answer = data.choices?.[0]?.message?.content?.trim();

    res.json({
      answer: answer || buildFallbackAnswer(question, profile),
    });
  } catch {
    res.json({
      answer: buildFallbackAnswer(
        typeof req.body?.question === 'string' ? req.body.question : '',
        req.body?.profile || {}
      ),
    });
  }
});

async function startServer() {
  const isProd = process.env.NODE_ENV === 'production';
  const port = Number(process.env.PORT) || 3000;

  if (!isProd) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('/{*splat}', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(port, '0.0.0.0', () => {
    console.log(`Server running on http://localhost:${port}`);
  });
}

startServer();
