export const DEFAULT_WHATSAPP_NUMBER = '9980925121';

export function normalizeWhatsAppDigits(raw?: string | null): string {
  const digits = (raw || DEFAULT_WHATSAPP_NUMBER).replace(/\D/g, '');
  if (!digits) return `91${DEFAULT_WHATSAPP_NUMBER}`;
  if (digits.length === 10) return `91${digits}`;
  return digits;
}

export function formatWhatsAppDisplay(raw?: string | null): string {
  const digits = (raw || DEFAULT_WHATSAPP_NUMBER).replace(/\D/g, '');
  if (digits.length === 10) return `+91 ${digits.slice(0, 5)} ${digits.slice(5)}`;
  if (digits.length === 12 && digits.startsWith('91')) {
    return `+91 ${digits.slice(2, 7)} ${digits.slice(7)}`;
  }
  return raw?.trim() || `+91 99809 25121`;
}

export function buildWhatsAppUrl(raw?: string | null, prefillMessage?: string): string {
  const digits = normalizeWhatsAppDigits(raw);
  const base = `https://wa.me/${digits}`;
  const trimmed = prefillMessage?.trim();
  if (!trimmed) return base;
  return `${base}?text=${encodeURIComponent(trimmed)}`;
}
