import { useState } from 'react';
import { ArrowRight, RotateCcw } from 'lucide-react';
import { usePortfolioSettings } from '../context/PortfolioSettingsContext';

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
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [history, setHistory] = useState<Exchange[]>([]);

  const submitQuestion = async (rawText: string) => {
    const question = rawText.trim();
    if (!question || loading) return;

    setLoading(true);
    setErrorMsg(null);
    setInput('');

    try {
      const response = await fetch('/api/ask', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          question,
          history: history.slice(-6).flatMap((turn) => [
            { role: 'user', content: turn.question },
            { role: 'assistant', content: turn.answer },
          ]),
        }),
      });

      const data = (await response.json()) as { answer?: string; error?: string };
      if (!response.ok || !data.answer) {
        throw new Error(data.error || 'Unable to reply right now.');
      }

      setHistory((prev) => [
        ...prev,
        { id: `${Date.now()}-${prev.length}`, question, answer: data.answer! },
      ]);
    } catch {
      setErrorMsg(`Something went wrong. You can email me directly at ${profile.email}.`);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    void submitQuestion(input);
  };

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
          Ask about a project, how the firmware works, or what I am building next.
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

        {errorMsg && (
          <p className="mb-3 rounded-xl border px-3.5 py-2 text-[12.5px]" style={{ backgroundColor: 'var(--alert-soft)', borderColor: 'var(--alert)', color: 'var(--alert)' }}>
            {errorMsg}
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
              onClick={() => {
                setHistory([]);
                setErrorMsg(null);
              }}
              className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full border cursor-pointer hover:border-[var(--accent)] hover:text-[var(--accent)]"
              style={{ borderColor: 'var(--border)', backgroundColor: 'var(--paper)', color: 'var(--ink-secondary)' }}
              aria-label="Clear conversation"
            >
              <RotateCcw className="h-3.5 w-3.5" />
            </button>
          )}
        </form>
      </div>
    </div>
  );
}
