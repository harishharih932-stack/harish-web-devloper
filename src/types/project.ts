export interface LiveLink {
  label: string;
  url: string;
}

export interface GroupedRepoEntry {
  name: string;
  github_url: string | null;
  live_url: string | null;
  language: string | null;
  private: boolean;
}

export interface Project {
  title: string;
  category: string;
  featured: boolean;
  repo: string | null;
  problem: string;
  solution: string;
  highlights: string[];
  code_url: string | null;
  merged_repos: string[];
  live_links: LiveLink[];
  flow?: string[];
  languages?: string[];
  topics?: string[];
  readme_summary?: string;
  readme_bullets?: string[];
  key_files?: string[];
  file_count?: number;
  commit_count?: number;
  latest_push?: string | null;
  latest_commit?: string | null;
  is_private?: boolean;
  repo_count?: number;
  grouped_repos?: GroupedRepoEntry[];
}

export interface BundleMeta {
  generatedAt: string;
  profile: string;
  totalRepositories: number;
  totalCodeFilesIncluded: number;
  publicRepositories: number;
  privateRepositories: number;
  totalGroupedProjects: number;
  totalLiveDeployments: number;
  totalPublicCodeProjects: number;
  languages: { name: string; count: number }[];
}

export interface AchievementItem {
  value: number;
  decimals?: number;
  label: string;
  detail: string;
}

export interface SkillEntry {
  name: string;
  group: 'Embedded & IoT' | 'AI & Vision' | 'Web & Software' | 'Engineering & Tools';
  matchTerms: string[];
}
