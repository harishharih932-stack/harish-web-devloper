import { motion } from 'framer-motion';
import { ACHIEVEMENTS, BUNDLE_META } from '../data/profile';
import { usePortfolioSettings } from '../context/PortfolioSettingsContext';

export default function EducationAchievements() {
  const { profile } = usePortfolioSettings();
  const maxLangCount = Math.max(...BUNDLE_META.languages.map((l) => l.count), 1);

  return (
    <div className="mx-auto max-w-[1160px] px-4 pt-8 pb-4 sm:px-6 sm:pt-10">
      <div className="mb-6">
        <p
          className="font-mono-tech text-[10px] font-medium uppercase tracking-[0.14em]"
          style={{ color: 'var(--accent)' }}
        >
          Credentials &amp; Stack
        </p>
        <h2
          className="mt-1 text-[1.9rem] leading-tight font-semibold tracking-[-0.03em] sm:text-[2.25rem]"
          style={{ color: 'var(--ink)' }}
        >
          Record of <span className="gold-word font-normal text-[1.1em]">shipped</span> work.
        </h2>
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        <div className="space-y-4 lg:col-span-7">
          <div className="apple-glass rounded-[22px] p-6">
            <p className="font-mono-tech text-[9.5px] uppercase tracking-[0.14em]" style={{ color: 'var(--accent)' }}>
              Education
            </p>
            <h3 className="mt-1.5 text-[1.35rem] font-semibold tracking-[-0.02em]" style={{ color: 'var(--ink)' }}>
              {profile.discipline}
            </h3>
            <p className="mt-1 text-[13.5px]" style={{ color: 'var(--ink-secondary)' }}>
              {profile.collegeLabel} · CGPA <strong style={{ color: 'var(--ink)' }}>{profile.cgpa}</strong>
            </p>
            <p className="mt-3 text-[13.5px] leading-[1.65]" style={{ color: 'var(--ink-secondary)' }}>
              Focus areas include ESP32 firmware, bare-metal SPI displays, digital J1939 telemetry, Verilog, browser-native developer tools, and applied machine learning pipelines.
            </p>
          </div>

          <div className="grid grid-cols-2 gap-3.5">
            {ACHIEVEMENTS.map((item, idx) => {
              const displayVal =
                item.label === 'Current CGPA'
                  ? profile.cgpa
                  : item.decimals
                    ? item.value.toFixed(item.decimals)
                    : String(item.value);
              return (
                <motion.div
                  key={item.label}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.25, delay: idx * 0.04 }}
                  className="apple-glass rounded-[18px] p-4 sm:p-5"
                >
                  <p className="text-[2rem] leading-none font-semibold tracking-[-0.03em] tabular-nums" style={{ color: 'var(--ink)' }}>
                    {displayVal}
                  </p>
                  <p className="mt-2 text-[12px] font-semibold" style={{ color: 'var(--accent)' }}>
                    {item.label}
                  </p>
                  <p className="mt-1 text-[11.5px] leading-relaxed" style={{ color: 'var(--ink-secondary)' }}>
                    {item.detail}
                  </p>
                </motion.div>
              );
            })}
          </div>
        </div>

        <div className="lg:col-span-5">
          <div className="apple-glass flex h-full flex-col justify-between rounded-[22px] p-6">
            <div>
              <p className="font-mono-tech text-[9.5px] uppercase tracking-[0.14em]" style={{ color: 'var(--accent)' }}>
                Repository Languages
              </p>
              <h3 className="mt-1.5 text-[1.25rem] font-semibold tracking-[-0.02em]" style={{ color: 'var(--ink)' }}>
                {BUNDLE_META.totalRepositories} GitHub repositories
              </h3>

              <div className="mt-5 space-y-4">
                {BUNDLE_META.languages.map((lang, idx) => {
                  const pct = Math.max(4, Math.round((lang.count / maxLangCount) * 100));
                  return (
                    <div key={lang.name}>
                      <div className="mb-1 flex items-center justify-between text-[12.5px]">
                        <span className="font-medium" style={{ color: 'var(--ink)' }}>{lang.name}</span>
                        <span className="font-mono-tech text-[11px] tabular-nums" style={{ color: 'var(--ink-muted)' }}>
                          {lang.count}
                        </span>
                      </div>
                      <div className="h-1.5 w-full overflow-hidden rounded-full" style={{ backgroundColor: 'var(--paper-alt)' }}>
                        <motion.div
                          initial={{ width: 0 }}
                          animate={{ width: `${pct}%` }}
                          transition={{ duration: 0.5, delay: idx * 0.05, ease: [0.22, 1, 0.36, 1] }}
                          className="h-full rounded-full"
                          style={{
                            backgroundColor: idx === 0 ? 'var(--accent)' : 'var(--ink-secondary)',
                            opacity: idx === 0 ? 1 : Math.max(0.45, 0.9 - idx * 0.12),
                          }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="mt-6 grid grid-cols-2 gap-4 border-t pt-4" style={{ borderColor: 'var(--border)' }}>
              <div>
                <p className="font-mono-tech text-[9.5px] uppercase" style={{ color: 'var(--ink-muted)' }}>Public Repos</p>
                <p className="mt-0.5 text-[18px] font-semibold tabular-nums" style={{ color: 'var(--ink)' }}>{BUNDLE_META.publicRepositories}</p>
              </div>
              <div>
                <p className="font-mono-tech text-[9.5px] uppercase" style={{ color: 'var(--ink-muted)' }}>Files Indexed</p>
                <p className="mt-0.5 text-[18px] font-semibold tabular-nums" style={{ color: 'var(--accent)' }}>
                  {BUNDLE_META.totalCodeFilesIncluded.toLocaleString()}
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
