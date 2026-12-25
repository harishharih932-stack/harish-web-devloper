import { useState } from 'react';
import { ArrowUpRight, Check, Copy, Mail, MessageCircle } from 'lucide-react';
import { usePortfolioSettings } from '../context/PortfolioSettingsContext';
import { buildWhatsAppUrl, formatWhatsAppDisplay } from '../utils/whatsapp';

export default function ContactSection() {
  const { profile } = usePortfolioSettings();
  const [copied, setCopied] = useState(false);

  const whatsappUrl = buildWhatsAppUrl(
    profile.whatsapp,
    `Hi ${profile.name}, I visited your portfolio and would like to connect.`
  );
  const whatsappDisplay = formatWhatsAppDisplay(profile.whatsapp);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(profile.email);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };

  return (
    <div className="mx-auto max-w-[780px] px-4 pt-2 pb-14 sm:px-6">
      <div className="apple-glass flex flex-col items-start justify-between gap-4 rounded-[22px] p-5 sm:flex-row sm:items-center sm:p-6">
        <div>
          <p className="font-mono-tech text-[9.5px] uppercase tracking-[0.14em]" style={{ color: 'var(--accent)' }}>
            Contact
          </p>
          <p className="mt-1 text-[15px] font-semibold tracking-[-0.015em]" style={{ color: 'var(--ink)' }}>
            Open to internships &amp; collaborations.
          </p>
          <p className="mt-0.5 font-mono-tech text-[11px]" style={{ color: 'var(--ink-muted)' }}>
            WhatsApp: {whatsappDisplay}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <a
            href={whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex h-9 items-center gap-1.5 rounded-full px-4 text-[12px] font-medium transition-opacity hover:opacity-90"
            style={{ backgroundColor: '#1E6F46', color: '#FFFFFF' }}
          >
            <MessageCircle className="h-3.5 w-3.5" />
            WhatsApp
          </a>
          <a
            href={`mailto:${profile.email}`}
            className="inline-flex h-9 items-center gap-1.5 rounded-full px-4 text-[12px] font-medium"
            style={{ backgroundColor: 'var(--ink)', color: 'var(--bg)' }}
          >
            <Mail className="h-3.5 w-3.5" />
            Email
          </a>
          <button
            type="button"
            onClick={handleCopy}
            className="inline-flex h-9 items-center gap-1.5 rounded-full border px-3.5 text-[12px] font-medium cursor-pointer hover:border-[var(--accent)] hover:text-[var(--accent)]"
            style={{ borderColor: 'var(--border)', backgroundColor: 'var(--paper)', color: 'var(--ink)' }}
          >
            {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
            {copied ? 'Copied' : profile.email}
          </button>
          <a
            href={profile.githubUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex h-9 items-center gap-1 rounded-full border px-3.5 text-[12px] font-medium hover:border-[var(--accent)] hover:text-[var(--accent)]"
            style={{ borderColor: 'var(--border)', backgroundColor: 'var(--paper)', color: 'var(--ink)' }}
          >
            GitHub
            <ArrowUpRight className="h-3.5 w-3.5" />
          </a>
          {profile.linkedinUrl && (
            <a
              href={profile.linkedinUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex h-9 items-center gap-1 rounded-full border px-3.5 text-[12px] font-medium hover:border-[var(--accent)] hover:text-[var(--accent)]"
              style={{ borderColor: 'var(--border)', backgroundColor: 'var(--paper)', color: 'var(--ink)' }}
            >
              LinkedIn
              <ArrowUpRight className="h-3.5 w-3.5" />
            </a>
          )}
        </div>
      </div>
    </div>
  );
}
