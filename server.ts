import 'dotenv/config';
import express from 'express';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI } from '@google/genai';
import {
  buildCompactContext,
  buildFallbackAnswer,
  type AnswerBundleMeta,
  type AnswerProfileInput,
  type AnswerProjectRecord,
} from './src/utils/portfolioAnswerCore.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const projectsPath = path.join(__dirname, 'src', 'data', 'projects.json');
const metaPath = path.join(__dirname, 'src', 'data', 'bundleMeta.json');

const projects: AnswerProjectRecord[] = JSON.parse(fs.readFileSync(projectsPath, 'utf8'));
const bundleMeta: AnswerBundleMeta = JSON.parse(fs.readFileSync(metaPath, 'utf8'));

function formatInput(question: string, rawHistory: unknown): string {
  if (!Array.isArray(rawHistory) || rawHistory.length === 0) return question;
  const lines = rawHistory
    .slice(-6)
    .map((entry: { role?: unknown; content?: unknown }) => {
      if (!entry || typeof entry !== 'object') return null;
      const role = entry.role === 'assistant' ? 'Harish' : 'Visitor';
      const content = typeof entry.content === 'string' ? entry.content.trim().slice(0, 400) : '';
      return content ? `${role}: ${content}` : null;
    })
    .filter((line): line is string => Boolean(line));

  if (lines.length === 0) return question;
  return `Recent conversation:\n${lines.join('\n')}\n\nVisitor's new question: ${question}`;
}

const app = express();
app.use(express.json({ limit: '1mb' }));

app.post('/api/ask', async (req, res) => {
  try {
    const question = typeof req.body?.question === 'string' ? req.body.question.trim().slice(0, 600) : '';
    const profile: AnswerProfileInput =
      req.body?.profile && typeof req.body.profile === 'object' ? req.body.profile : {};

    if (!question) {
      res.status(400).json({ error: 'Please enter a question.' });
      return;
    }

    const apiKey = process.env.GEMINI_API_KEY?.trim();
    if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
      res.json({
        answer: buildFallbackAnswer(question, profile, projects, bundleMeta),
        source: 'portfolio',
      });
      return;
    }

    const ai = new GoogleGenAI({
      apiKey,
      httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
    });
    const model = process.env.GEMINI_MODEL?.trim() || 'gemini-helium';

    const systemInstruction = [
      `You are ${profile.name || 'Harish'}, speaking directly in first person ("I", "my") to someone visiting your portfolio.`,
      `Sound natural, calm, humble, sharp, and technically clear — like a strong engineering student replying to a recruiter, interviewer, or collaborator.`,
      `Never mention models, prompts, APIs, context windows, or say you are an AI or assistant.`,
      `Answer concisely in 2 to 4 plain-text sentences. Use only the facts below; never invent links, numbers, internships, or colleges not listed.`,
      `If asked how to message you, include WhatsApp (${profile.whatsapp || '9980925121'}) and email (${profile.email || 'sir21142@gmail.com'}).`,
      `If asked something outside this portfolio, briefly invite them to message on WhatsApp or email ${profile.email || 'sir21142@gmail.com'}.`,
      '',
      buildCompactContext(profile, projects, bundleMeta),
    ].join('\n');

    const interaction = await ai.interactions.create({
      model,
      system_instruction: systemInstruction,
      input: formatInput(question, req.body?.history),
      store: false,
    });

    const answer = interaction.output_text?.trim();
    res.json({
      answer: answer || buildFallbackAnswer(question, profile, projects, bundleMeta),
      source: answer ? 'model' : 'portfolio',
    });
  } catch {
    res.json({
      answer: buildFallbackAnswer(
        typeof req.body?.question === 'string' ? req.body.question : '',
        req.body?.profile || {},
        projects,
        bundleMeta
      ),
      source: 'portfolio',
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
