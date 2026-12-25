import { useCallback, useEffect, useMemo, useState } from 'react';
import { AnimatePresence, MotionConfig, motion } from 'framer-motion';
import { PROJECTS } from './data/profile';
import type { Project } from './types/project';
import { PortfolioSettingsProvider, usePortfolioSettings } from './context/PortfolioSettingsContext';
import Navbar, { type PortfolioTab } from './components/Navbar';
import HeroSection from './components/HeroSection';
import FeaturedProjects from './components/FeaturedProjects';
import ProjectArchive from './components/ProjectArchive';
import EducationAchievements from './components/EducationAchievements';
import SkillsSection from './components/SkillsSection';
import AskSection from './components/AskSection';
import ContactSection from './components/ContactSection';
import CaseStudyModal from './components/CaseStudyModal';
import SettingsDrawer from './components/SettingsDrawer';
import IntroSplash from './components/IntroSplash';

const VALID_TABS: PortfolioTab[] = ['overview', 'projects', 'live', 'credentials', 'ask'];

function getInitialTab(): PortfolioTab {
  const hash = window.location.hash.replace('#', '') as PortfolioTab;
  return VALID_TABS.includes(hash) ? hash : 'overview';
}

interface PortfolioShellProps {
  hasEntered: boolean;
}

function PortfolioShell({ hasEntered }: PortfolioShellProps) {
  const { theme } = usePortfolioSettings();
  const [activeTab, setActiveTab] = useState<PortfolioTab>(getInitialTab);
  const [activeProject, setActiveProject] = useState<Project | null>(null);
  const [originRect, setOriginRect] = useState<DOMRect | null>(null);

  useEffect(() => {
    const onHashChange = () => {
      const hash = window.location.hash.replace('#', '') as PortfolioTab;
      if (VALID_TABS.includes(hash)) setActiveTab(hash);
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  const handleTabChange = useCallback((tab: PortfolioTab) => {
    setActiveTab(tab);
    window.history.replaceState(null, '', tab === 'overview' ? '#overview' : `#${tab}`);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const handleOpenProject = useCallback((project: Project, rect?: DOMRect) => {
    setOriginRect(rect || null);
    setActiveProject(project);
  }, []);

  const activeIndex = useMemo(() => {
    if (!activeProject) return -1;
    return PROJECTS.findIndex((p) => p.title === activeProject.title);
  }, [activeProject]);

  const handleNavigateProject = useCallback(
    (direction: 'prev' | 'next') => {
      if (activeIndex === -1) return;
      const nextIdx =
        direction === 'next'
          ? (activeIndex + 1) % PROJECTS.length
          : (activeIndex - 1 + PROJECTS.length) % PROJECTS.length;
      setOriginRect(null);
      setActiveProject(PROJECTS[nextIdx]);
    },
    [activeIndex]
  );

  const isStudioMatchedIntro = activeTab === 'overview' && theme === 'light';

  return (
    <div
      className="relative min-h-screen w-full transition-colors duration-200"
      style={{ backgroundColor: isStudioMatchedIntro ? '#FAF9F7' : 'var(--bg)', color: 'var(--ink)' }}
    >
      {!isStudioMatchedIntro && <div className="studio-backdrop" aria-hidden="true" />}

      <div className="relative z-10 flex min-h-screen flex-col">
        <Navbar activeTab={activeTab} onTabChange={handleTabChange} />

        <main className="flex-1">
          <AnimatePresence mode="wait">
            <motion.div
              key={activeTab}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
            >
              {activeTab === 'overview' && (
                <HeroSection onNavigateTab={handleTabChange} hasEntered={hasEntered} />
              )}
              {activeTab === 'projects' && <FeaturedProjects onOpenProject={handleOpenProject} />}
              {activeTab === 'live' && <ProjectArchive onOpenProject={handleOpenProject} />}
              {activeTab === 'credentials' && (
                <>
                  <EducationAchievements />
                  <SkillsSection onOpenProject={handleOpenProject} />
                </>
              )}
              {activeTab === 'ask' && (
                <>
                  <AskSection />
                  <ContactSection />
                </>
              )}
            </motion.div>
          </AnimatePresence>
        </main>
      </div>

      <CaseStudyModal
        project={activeProject}
        projectIndex={activeIndex}
        totalCount={PROJECTS.length}
        originRect={originRect}
        onClose={() => setActiveProject(null)}
        onNavigate={handleNavigateProject}
      />
      <SettingsDrawer />
    </div>
  );
}

export default function App() {
  const [hasEntered, setHasEntered] = useState(false);

  return (
    <MotionConfig reducedMotion="user">
      <PortfolioSettingsProvider>
        <IntroSplash onEnter={() => setHasEntered(true)} />
        <PortfolioShell hasEntered={hasEntered} />
      </PortfolioSettingsProvider>
    </MotionConfig>
  );
}
