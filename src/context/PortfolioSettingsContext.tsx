import { createContext, useContext, useEffect, useState } from 'react';
import { PROFILE as DEFAULT_PROFILE } from '../data/profile';

export type ThemeMode = 'light' | 'dark';

export interface EditableProfile {
  name: string;
  role: string;
  discipline: string;
  collegeLabel: string;
  cgpa: string;
  email: string;
  whatsapp: string;
  githubUrl: string;
  githubHandle: string;
  linkedinUrl: string;
  summary: string;
  photoDataUrl: string | null;
}

interface SettingsContextValue {
  theme: ThemeMode;
  setTheme: (theme: ThemeMode) => void;
  toggleTheme: () => void;
  profile: EditableProfile;
  updateProfile: (patch: Partial<EditableProfile>) => void;
  resetProfile: () => void;
  settingsOpen: boolean;
  setSettingsOpen: (open: boolean) => void;
}

const THEME_KEY = 'portfolio_theme_v1';
const PROFILE_KEY = 'portfolio_profile_v1';

const INITIAL_PROFILE: EditableProfile = {
  name: DEFAULT_PROFILE.name,
  role: DEFAULT_PROFILE.role,
  discipline: DEFAULT_PROFILE.discipline,
  collegeLabel: DEFAULT_PROFILE.collegeLabel,
  cgpa: DEFAULT_PROFILE.cgpa,
  email: DEFAULT_PROFILE.email,
  whatsapp: DEFAULT_PROFILE.whatsapp,
  githubUrl: DEFAULT_PROFILE.githubUrl,
  githubHandle: DEFAULT_PROFILE.githubHandle,
  linkedinUrl: DEFAULT_PROFILE.linkedinUrl || '',
  summary: DEFAULT_PROFILE.summary,
  photoDataUrl: null,
};

const SettingsContext = createContext<SettingsContextValue | null>(null);

export function PortfolioSettingsProvider({ children }: { children: React.ReactNode }) {
  const [theme, setThemeState] = useState<ThemeMode>(() => {
    try {
      const saved = localStorage.getItem(THEME_KEY);
      return saved === 'dark' ? 'dark' : 'light';
    } catch {
      return 'light';
    }
  });

  const [profile, setProfile] = useState<EditableProfile>(() => {
    try {
      const saved = localStorage.getItem(PROFILE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        return { ...INITIAL_PROFILE, ...parsed };
      }
    } catch {
      // Ignore corrupt storage
    }
    return INITIAL_PROFILE;
  });

  const [settingsOpen, setSettingsOpen] = useState(false);

  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    try {
      localStorage.setItem(THEME_KEY, theme);
    } catch {
      // Ignore quota errors
    }
  }, [theme]);

  useEffect(() => {
    try {
      localStorage.setItem(PROFILE_KEY, JSON.stringify(profile));
    } catch {
      // Ignore quota errors (e.g., oversized image)
    }
  }, [profile]);

  const setTheme = (next: ThemeMode) => setThemeState(next);
  const toggleTheme = () => setThemeState((prev) => (prev === 'light' ? 'dark' : 'light'));

  const updateProfile = (patch: Partial<EditableProfile>) => {
    setProfile((prev) => {
      const next = { ...prev, ...patch };
      if (patch.githubUrl !== undefined) {
        next.githubHandle = patch.githubUrl.replace(/^https?:\/\//, '').replace(/\/$/, '');
      }
      return next;
    });
  };

  const resetProfile = () => {
    setProfile(INITIAL_PROFILE);
    try {
      localStorage.removeItem(PROFILE_KEY);
    } catch {
      // Ignore
    }
  };

  return (
    <SettingsContext.Provider
      value={{
        theme,
        setTheme,
        toggleTheme,
        profile,
        updateProfile,
        resetProfile,
        settingsOpen,
        setSettingsOpen,
      }}
    >
      {children}
    </SettingsContext.Provider>
  );
}

export function usePortfolioSettings(): SettingsContextValue {
  const ctx = useContext(SettingsContext);
  if (!ctx) {
    throw new Error('usePortfolioSettings must be used inside PortfolioSettingsProvider');
  }
  return ctx;
}
