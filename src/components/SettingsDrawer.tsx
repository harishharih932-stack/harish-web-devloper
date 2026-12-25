import { useEffect, useRef } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Camera, Moon, RotateCcw, Sun, Trash2, X } from 'lucide-react';
import { usePortfolioSettings } from '../context/PortfolioSettingsContext';

export default function SettingsDrawer() {
  const {
    theme,
    setTheme,
    profile,
    updateProfile,
    resetProfile,
    settingsOpen,
    setSettingsOpen,
  } = usePortfolioSettings();

  const fileInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (!settingsOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setSettingsOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [settingsOpen, setSettingsOpen]);

  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !file.type.startsWith('image/')) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        updateProfile({ photoDataUrl: reader.result });
      }
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  return (
    <AnimatePresence>
      {settingsOpen && (
        <motion.div
          key="settings-backdrop"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          className="fixed inset-0 z-50 flex justify-end p-2 sm:p-4"
          style={{ backgroundColor: 'rgba(10, 10, 12, 0.45)', backdropFilter: 'blur(8px)' }}
          onClick={() => setSettingsOpen(false)}
          role="dialog"
          aria-modal="true"
          aria-label="Portfolio settings"
        >
          <motion.aside
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ duration: 0.26, ease: [0.22, 1, 0.36, 1] }}
            className="apple-glass-strong flex h-full w-full max-w-md flex-col overflow-hidden rounded-[24px]"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b px-6 py-4" style={{ borderColor: 'var(--border)' }}>
              <div>
                <p className="font-mono-tech text-[9.5px] uppercase tracking-[0.12em]" style={{ color: 'var(--accent)' }}>
                  Preferences
                </p>
                <h2 className="text-[1.15rem] font-semibold tracking-[-0.02em]" style={{ color: 'var(--ink)' }}>
                  Settings
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setSettingsOpen(false)}
                className="inline-flex h-8 w-8 items-center justify-center rounded-full border cursor-pointer hover:border-[var(--accent)] hover:text-[var(--accent)]"
                style={{ borderColor: 'var(--border)', color: 'var(--ink)', backgroundColor: 'var(--paper)' }}
                aria-label="Close settings"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="arch-scroll flex-1 space-y-6 overflow-y-auto px-6 py-5">
              <div>
                <p className="mb-2.5 font-mono-tech text-[9.5px] uppercase tracking-[0.12em]" style={{ color: 'var(--accent)' }}>
                  Appearance
                </p>
                <div className="grid grid-cols-2 gap-2.5">
                  <button
                    type="button"
                    onClick={() => setTheme('light')}
                    className="flex items-center justify-center gap-2 rounded-xl border py-2.5 text-[12.5px] font-medium cursor-pointer transition-colors"
                    style={{
                      backgroundColor: theme === 'light' ? 'var(--accent-soft)' : 'var(--paper)',
                      borderColor: theme === 'light' ? 'var(--accent)' : 'var(--border)',
                      color: theme === 'light' ? 'var(--accent)' : 'var(--ink-secondary)',
                    }}
                  >
                    <Sun className="h-4 w-4" />
                    Light
                  </button>
                  <button
                    type="button"
                    onClick={() => setTheme('dark')}
                    className="flex items-center justify-center gap-2 rounded-xl border py-2.5 text-[12.5px] font-medium cursor-pointer transition-colors"
                    style={{
                      backgroundColor: theme === 'dark' ? 'var(--accent-soft)' : 'var(--paper)',
                      borderColor: theme === 'dark' ? 'var(--accent)' : 'var(--border)',
                      color: theme === 'dark' ? 'var(--accent)' : 'var(--ink-secondary)',
                    }}
                  >
                    <Moon className="h-4 w-4" />
                    Dark
                  </button>
                </div>
              </div>

              <div>
                <p className="mb-2.5 font-mono-tech text-[9.5px] uppercase tracking-[0.12em]" style={{ color: 'var(--accent)' }}>
                  Portrait Photo
                </p>
                <div className="flex items-center gap-3.5">
                  <div
                    className="flex h-16 w-14 shrink-0 items-center justify-center overflow-hidden rounded-xl border"
                    style={{ backgroundColor: 'var(--paper)', borderColor: 'var(--border)' }}
                  >
                    {profile.photoDataUrl ? (
                      <img src={profile.photoDataUrl} alt="Portrait preview" className="h-full w-full object-cover" />
                    ) : (
                      <span className="font-editorial text-xl italic" style={{ color: 'var(--gold-line)' }}>
                        {profile.name.slice(0, 1).toUpperCase()}
                      </span>
                    )}
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      className="inline-flex h-8 items-center gap-1.5 rounded-full border px-3 text-[11.5px] font-medium cursor-pointer hover:border-[var(--accent)] hover:text-[var(--accent)]"
                      style={{ backgroundColor: 'var(--paper)', borderColor: 'var(--border)', color: 'var(--ink)' }}
                    >
                      <Camera className="h-3.5 w-3.5" />
                      {profile.photoDataUrl ? 'Replace' : 'Upload'}
                    </button>
                    {profile.photoDataUrl && (
                      <button
                        type="button"
                        onClick={() => updateProfile({ photoDataUrl: null })}
                        className="inline-flex h-8 items-center gap-1 rounded-full border px-3 text-[11.5px] font-medium cursor-pointer hover:border-[var(--alert)] hover:text-[var(--alert)]"
                        style={{ backgroundColor: 'var(--paper)', borderColor: 'var(--border)', color: 'var(--ink-secondary)' }}
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                        Remove
                      </button>
                    )}
                  </div>
                  <input ref={fileInputRef} type="file" accept="image/*" onChange={handlePhotoUpload} className="sr-only" />
                </div>
              </div>

              <div className="space-y-3.5">
                <p className="font-mono-tech text-[9.5px] uppercase tracking-[0.12em]" style={{ color: 'var(--accent)' }}>
                  Profile Details (Saved Locally)
                </p>
                {[
                  { label: 'Name', key: 'name' as const, type: 'text' },
                  { label: 'Role', key: 'role' as const, type: 'text' },
                  { label: 'Discipline', key: 'discipline' as const, type: 'text' },
                  { label: 'Program', key: 'collegeLabel' as const, type: 'text' },
                  { label: 'CGPA', key: 'cgpa' as const, type: 'text' },
                  { label: 'Email', key: 'email' as const, type: 'email' },
                  { label: 'WhatsApp Number', key: 'whatsapp' as const, type: 'tel' },
                  { label: 'GitHub URL', key: 'githubUrl' as const, type: 'url' },
                  { label: 'LinkedIn URL (Optional)', key: 'linkedinUrl' as const, type: 'url' },
                ].map((field) => (
                  <label key={field.key} className="block">
                    <span className="mb-1 block font-mono-tech text-[9px] uppercase tracking-[0.1em]" style={{ color: 'var(--ink-muted)' }}>
                      {field.label}
                    </span>
                    <input
                      type={field.type}
                      value={profile[field.key]}
                      onChange={(e) => updateProfile({ [field.key]: e.target.value })}
                      className="h-9 w-full rounded-xl border px-3 text-[12.5px] focus:border-[var(--accent)]"
                      style={{ backgroundColor: 'var(--paper)', borderColor: 'var(--border)', color: 'var(--ink)' }}
                    />
                  </label>
                ))}
                <label className="block">
                  <span className="mb-1 block font-mono-tech text-[9px] uppercase tracking-[0.1em]" style={{ color: 'var(--ink-muted)' }}>
                    Summary
                  </span>
                  <textarea
                    rows={3}
                    value={profile.summary}
                    onChange={(e) => updateProfile({ summary: e.target.value })}
                    className="w-full rounded-xl border p-3 text-[12.5px] leading-relaxed focus:border-[var(--accent)]"
                    style={{ backgroundColor: 'var(--paper)', borderColor: 'var(--border)', color: 'var(--ink)' }}
                  />
                </label>
              </div>
            </div>

            <div className="flex items-center justify-between border-t px-6 py-4" style={{ borderColor: 'var(--border)' }}>
              <button
                type="button"
                onClick={resetProfile}
                className="inline-flex items-center gap-1.5 font-mono-tech text-[10px] uppercase tracking-[0.06em] cursor-pointer hover:text-[var(--alert)]"
                style={{ color: 'var(--ink-muted)' }}
              >
                <RotateCcw className="h-3.5 w-3.5" />
                Reset
              </button>
              <button
                type="button"
                onClick={() => setSettingsOpen(false)}
                className="inline-flex h-9 items-center rounded-full px-5 text-[12px] font-medium cursor-pointer"
                style={{ backgroundColor: 'var(--ink)', color: 'var(--bg)' }}
              >
                Done
              </button>
            </div>
          </motion.aside>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
