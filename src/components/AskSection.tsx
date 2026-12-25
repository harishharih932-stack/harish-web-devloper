import { useState } from 'react';
import { ArrowRight, MessageCircle, RotateCcw } from 'lucide-react';
import { usePortfolioSettings } from '../context/PortfolioSettingsContext';
import { answerFromPortfolio } from '../utils/portfolioAnswer';
import { buildWhatsAppUrl, formatWhatsAppDisplay } from '../utils/whatsapp';

interface Exchange {
  id: string;
  question: string;
  answer: string;
}

const STARTER_PROMPTS = [
  'Tell me about the Truck Black Box',
  'How does SimpleESP work?',
  'Which builds fit embedded roles?',
  'How many hackathons have you won?',
];

export default function AskSection() {
  const { profile } = usePortfolioSettings();
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [history, setHistory] = useState<Exchange[]>([]);

  const submitQuestion = async (rawText: string) => {
    const question = rawText.trim();
    if (!question || loading) return;

    setLoading(true);
    setInput('');

    const payloadProfile = {
      name: profile.name,
      role: profile.role,
      discipline: profile.discipline,
      collegeLabel: profile.collegeLabel,
      cgpa: profile.cgpa,
      email: profile.email,
      whatsapp: profile.whatsapp,
      githubUrl: profile.githubUrl,
      linkedinUrl: profile.linkedinUrl,
      summary: profile.summary,
    };

    let answer = '';
    try {
      const response = await fetch('/api/ask', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          question,
          profile: payloadProfile,
          history: history.slice(-6).flatMap((turn) => [
            { role: 'user', content: turn.question },
            { role: 'assistant', content: turn.answer },
          ]),
        }),
      });

      const contentType = response.headers.get('content-type') || '';
      if (response.ok && contentType.includes('application/json')) {
        const data = (await response.json()) as { answer?: string };
        if (data.answer?.trim()) {
          answer = data.answer.trim();
        }
      }
    } catch {
      // Static deploy or unreachable endpoint falls back to built-in portfolio knowledge
    }

    if (!answer) {
      answer = answerFromPortfolio(question, payloadProfile);
    }

    setHistory((prev) => [
      ...prev,
      { id: `${Date.now()}-${prev.length}`, question, answer },
    ]);
    setLoading(false);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    void submitQuestion(input);
  };

  const lastQuestion = history[history.length - 1]?.question;
  const whatsappUrl = buildWhatsAppUrl(
    profile.whatsapp,
    lastQuestion
      ? `Hi ${profile.name}, I saw your portfolio and wanted to ask: ${lastQuestion}`
      : `Hi ${profile.name}, I saw your portfolio and wanted to connect.`
  );

  return (
    <div className="mx-auto max-w-[780px] px-4 pt-8 pb-6 sm:px-6 sm:pt-12">
      <div className="mb-6 text-center">
        <p className="font-mono-tech text-[10px] font-medium uppercase tracking-[0.14em]" style={{ color: 'var(--accent)' }}>
          Direct Note
        </p>
        <h2 className="mt-1 text-[2rem] leading-tight font-semibold tracking-[-0.03em] sm:text-[2.4rem]" style={{ color: 'var(--ink)' }}>
          Any <span className="gold-word font-normal text-[1.1em]">questions?</span>
        </h2>
        <p className="mx-auto mt-1.5 max-w-md text-[13.5px] leading-relaxed" style={{ color: 'var(--ink-secondary)' }}>
          Ask about a project, how the firmware works, or message me directly on WhatsApp.
        </p>
      </div>

      <div className="apple-glass rounded-[24px] p-5 sm:p-6">
        <div className="mb-5 flex flex-wrap justify-center gap-1.5">
          {STARTER_PROMPTS.map((prompt) => (
            <button
              key={prompt}
              type="button"
              onClick={() => void submitQuestion(prompt)}
              disabled={loading}
              className="rounded-full border px-3 py-1.5 text-[11.5px] transition-colors cursor-pointer disabled:opacity-50 hover:border-[var(--accent)] hover:text-[var(--accent)]"
              style={{ backgroundColor: 'var(--paper)', borderColor: 'var(--border)', color: 'var(--ink-secondary)' }}
            >
              {prompt}
            </button>
          ))}
        </div>

        {history.length > 0 && (
          <div className="mb-5 space-y-4 border-t pt-5" style={{ borderColor: 'var(--border)' }}>
            {history.map((turn) => (
              <div key={turn.id} className="space-y-2">
                <div className="flex justify-end">
                  <p
                    className="max-w-[85%] rounded-2xl rounded-tr-sm px-4 py-2 text-[13px] leading-relaxed"
                    style={{ backgroundColor: 'var(--ink)', color: 'var(--bg)' }}
                  >
                    {turn.question}
                  </p>
                </div>
                <div className="flex justify-start">
                  <div
                    className="max-w-[90%] rounded-2xl rounded-tl-sm border px-4 py-2.5"
                    style={{ backgroundColor: 'var(--paper)', borderColor: 'var(--border)' }}
                  >
                    <p className="mb-0.5 font-mono-tech text-[9.5px] uppercase tracking-[0.1em]" style={{ color: 'var(--accent)' }}>
                      {profile.name}
                    </p>
                    <p className="whitespace-pre-line text-[13px] leading-[1.65]" style={{ color: 'var(--ink)' }}>
                      {turn.answer}
                    </p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {loading && (
          <p className="mb-3 text-center font-mono-tech text-[11px]" style={{ color: 'var(--accent)' }}>
            Replying...
          </p>
        )}

        <form onSubmit={handleSubmit} className="flex gap-2">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Ask anything about my work..."
            className="h-11 flex-1 rounded-full border px-4 text-[13.5px] focus:border-[var(--accent)]"
            style={{ backgroundColor: 'var(--paper)', borderColor: 'var(--border)', color: 'var(--ink)' }}
            aria-label="Ask a question"
          />
          <button
            type="submit"
            disabled={loading || !input.trim()}
            className="inline-flex h-11 items-center gap-1.5 rounded-full px-5 text-[12.5px] font-medium cursor-pointer disabled:opacity-50"
            style={{ backgroundColor: 'var(--ink)', color: 'var(--bg)' }}
          >
            Send
            <ArrowRight className="h-3.5 w-3.5" />
          </button>
          {history.length > 0 && (
            <button
              type="button"
              onClick={() => setHistory([])}
              className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full border cursor-pointer hover:border-[var(--accent)] hover:text-[var(--accent)]"
              style={{ borderColor: 'var(--border)', backgroundColor: 'var(--paper)', color: 'var(--ink-secondary)' }}
              aria-label="Clear conversation"
            >
              <RotateCcw className="h-3.5 w-3.5" />
            </button>
          )}
        </form>

        <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t pt-3.5" style={{ borderColor: 'var(--border)' }}>
          <span className="text-[11.5px]" style={{ color: 'var(--ink-muted)' }}>
            Prefer a direct reply?
          </span>
          <a
            href={whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex h-8 items-center gap-1.5 rounded-full px-3.5 text-[11.5px] font-medium transition-opacity hover:opacity-90"
            style={{ backgroundColor: '#1E6F46', color: '#FFFFFF' }}
          >
            <MessageCircle className="h-3.5 w-3.5" />
            Message on WhatsApp ({formatWhatsAppDisplay(profile.whatsapp)})
          </a>
        </div>
      </div>
    </div>
  );
}
