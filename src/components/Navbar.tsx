import { motion } from 'framer-motion';
import { Moon, SlidersHorizontal, Sun } from 'lucide-react';
import { usePortfolioSettings } from '../context/PortfolioSettingsContext';

export type PortfolioTab = 'overview' | 'projects' | 'live' | 'credentials' | 'ask';

interface NavbarProps {
  activeTab: PortfolioTab;
  onTabChange: (tab: PortfolioTab) => void;
}

const TABS: { id: PortfolioTab; label: string }[] = [
  { id: 'overview', label: 'Overview' },
  { id: 'projects', label: 'Projects' },
  { id: 'live', label: 'Live' },
  { id: 'credentials', label: 'Credentials' },
  { id: 'ask', label: 'Ask' },
];

export default function Navbar({ activeTab, onTabChange }: NavbarProps) {
  const { profile, theme, toggleTheme, setSettingsOpen } = usePortfolioSettings();

  return (
    <header className="sticky top-0 z-40 w-full px-4 pt-3 pb-2 sm:px-6">
      <div className="mx-auto flex max-w-[1160px] items-center justify-between gap-3">
        {/* Compact wordmark */}
        <button
          type="button"
          onClick={() => onTabChange('overview')}
          className="apple-dock inline-flex h-10 shrink-0 items-center gap-1.5 rounded-full px-4 text-[14px] font-semibold tracking-[-0.02em] cursor-pointer whitespace-nowrap"
          style={{ color: 'var(--ink)' }}
        >
          <span>{profile.name}</span>
          <span
            className="h-1.5 w-1.5 rounded-full"
            style={{ backgroundColor: 'var(--accent)' }}
            aria-hidden="true"
          />
        </button>

        {/* Centered Apple-style floating frosted glass tab dock */}
        <nav
          className="apple-dock hidden items-center rounded-full p-1 md:flex"
          aria-label="Primary tabs"
        >
          {TABS.map((tab) => {
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => onTabChange(tab.id)}
                className="relative rounded-full px-4 py-1.5 text-[12.5px] font-medium whitespace-nowrap cursor-pointer transition-colors duration-150"
                style={{
                  color: active ? 'var(--accent-contrast)' : 'var(--ink-secondary)',
                }}
              >
                {active && (
                  <motion.span
                    layoutId="appleTabPill"
                    transition={{ type: 'spring', stiffness: 420, damping: 34 }}
                    className="absolute inset-0 rounded-full"
                    style={{ backgroundColor: 'var(--ink)' }}
                    aria-hidden="true"
                  />
                )}
                <span
                  className="relative z-10"
                  style={{ color: active ? 'var(--bg)' : undefined }}
                >
                  {tab.label}
                </span>
              </button>
            );
          })}
        </nav>

        {/* Right compact utility controls */}
        <div className="flex shrink-0 items-center gap-2">
          <button
            type="button"
            onClick={toggleTheme}
            className="apple-dock inline-flex h-10 w-10 items-center justify-center rounded-full cursor-pointer transition-colors hover:text-[var(--accent)]"
            style={{ color: 'var(--ink)' }}
            aria-label={theme === 'light' ? 'Switch to dark mode' : 'Switch to light mode'}
          >
            {theme === 'light' ? <Moon className="h-4 w-4" /> : <Sun className="h-4 w-4" />}
          </button>

          <button
            type="button"
            onClick={() => setSettingsOpen(true)}
            className="apple-dock inline-flex h-10 items-center gap-1.5 rounded-full px-3.5 text-[12px] font-medium cursor-pointer transition-colors hover:text-[var(--accent)] whitespace-nowrap"
            style={{ color: 'var(--ink)' }}
            aria-label="Open portfolio settings"
          >
            <SlidersHorizontal className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">Settings</span>
          </button>
        </div>
      </div>

      {/* Compact mobile segmented tab bar */}
      <nav
        className="apple-dock mx-auto mt-2.5 flex max-w-md items-center justify-between overflow-x-auto rounded-full p-1 md:hidden"
        aria-label="Mobile tabs"
      >
        {TABS.map((tab) => {
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => onTabChange(tab.id)}
              className="relative flex-1 rounded-full px-2.5 py-1.5 text-[11px] font-medium whitespace-nowrap cursor-pointer"
              style={{ color: active ? 'var(--bg)' : 'var(--ink-secondary)' }}
            >
              {active && (
                <motion.span
                  layoutId="appleTabPillMobile"
                  transition={{ type: 'spring', stiffness: 420, damping: 34 }}
                  className="absolute inset-0 rounded-full"
                  style={{ backgroundColor: 'var(--ink)' }}
                  aria-hidden="true"
                />
              )}
              <span className="relative z-10">{tab.label}</span>
            </button>
          );
        })}
      </nav>
    </header>
  );
}
