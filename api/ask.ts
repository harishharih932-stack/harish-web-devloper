import fs from 'fs';
import path from 'path';
import { GoogleGenAI } from '@google/genai';
import {
  buildCompactContext,
  buildFallbackAnswer,
  type AnswerBundleMeta,
  type AnswerProfileInput,
  type AnswerProjectRecord,
} from '../src/utils/portfolioAnswerCore.ts';

interface ApiRequest {
  method?: string;
  body?: unknown;
}

interface ApiResponse {
  status: (code: number) => ApiResponse;
  json: (payload: unknown) => void;
  setHeader?: (name: string, value: string) => void;
  end?: () => void;
}

interface HistoryTurn {
  role?: unknown;
  content?: unknown;
}

let cachedProjects: AnswerProjectRecord[] | null = null;
let cachedMeta: AnswerBundleMeta | null = null;

function loadData(): { projects: AnswerProjectRecord[]; bundleMeta: AnswerBundleMeta } {
  if (!cachedProjects || !cachedMeta) {
    const base = path.join(process.cwd(), 'src', 'data');
    cachedProjects = JSON.parse(fs.readFileSync(path.join(base, 'projects.json'), 'utf8'));
    cachedMeta = JSON.parse(fs.readFileSync(path.join(base, 'bundleMeta.json'), 'utf8'));
  }
  return { projects: cachedProjects!, bundleMeta: cachedMeta! };
}

function parseBody(body: unknown): Record<string, unknown> {
  if (typeof body === 'string') {
    try {
      const parsed = JSON.parse(body);
      return parsed && typeof parsed === 'object' ? (parsed as Record<string, unknown>) : {};
    } catch {
      return {};
    }
  }
  return body && typeof body === 'object' ? (body as Record<string, unknown>) : {};
}

function formatInput(question: string, rawHistory: unknown): string {
  if (!Array.isArray(rawHistory) || rawHistory.length === 0) return question;
  const lines = rawHistory
    .slice(-6)
    .map((entry: HistoryTurn) => {
      if (!entry || typeof entry !== 'object') return null;
      const role = entry.role === 'assistant' ? 'Harish' : 'Visitor';
      const content = typeof entry.content === 'string' ? entry.content.trim().slice(0, 400) : '';
      return content ? `${role}: ${content}` : null;
    })
    .filter((line): line is string => Boolean(line));

  if (lines.length === 0) return question;
  return `Recent conversation:\n${lines.join('\n')}\n\nVisitor's new question: ${question}`;
}

export default async function handler(req: ApiRequest, res: ApiResponse) {
  if (req.method === 'OPTIONS') {
    res.setHeader?.('Allow', 'POST, OPTIONS');
    res.status(204).end?.();
    return;
  }

  if (req.method !== 'POST') {
    res.setHeader?.('Allow', 'POST, OPTIONS');
    res.status(405).json({ error: 'Method not allowed.' });
    return;
  }

  const body = parseBody(req.body);
  const question = typeof body.question === 'string' ? body.question.trim().slice(0, 600) : '';
  const profile: AnswerProfileInput =
    body.profile && typeof body.profile === 'object' ? (body.profile as AnswerProfileInput) : {};

  if (!question) {
    res.status(400).json({ error: 'Please enter a question.' });
    return;
  }

  const { projects, bundleMeta } = loadData();
  const apiKey = process.env.GEMINI_API_KEY?.trim();

  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
    res.status(200).json({
      answer: buildFallbackAnswer(question, profile, projects, bundleMeta),
      source: 'portfolio',
    });
    return;
  }

  try {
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
      input: formatInput(question, body.history),
      store: false,
    });

    const answer = interaction.output_text?.trim();
    if (!answer) {
      res.status(200).json({
        answer: buildFallbackAnswer(question, profile, projects, bundleMeta),
        source: 'portfolio',
      });
      return;
    }

    res.status(200).json({ answer, source: 'model' });
  } catch {
    res.status(200).json({
      answer: buildFallbackAnswer(question, profile, projects, bundleMeta),
      source: 'portfolio',
    });
  }
}
