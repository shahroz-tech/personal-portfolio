export type DesignStyle = "hybrid" | "mono" | "swiss" | "glass";
export type ThemeMode = "dark" | "light";

export interface SectionVisibility {
  heroPortrait: boolean;
  heroJsonCard: boolean;
  heroMetrics: boolean;
  heroResumeBtn: boolean;
  heroPhoneWhatsapp: boolean;
  techMarquee: boolean;
  githubPulse: boolean;
  projectsSection: boolean;
  apiPlayground: boolean;
  experienceSection: boolean;
  educationCard: boolean;
  nowFeed: boolean;
  notesSection: boolean;
  newsletterBar: boolean;
  testimonialsSection: boolean;
  certificationsSection: boolean;
  contactSection: boolean;
}

export interface ApiPlaygroundConfig {
  label: string;
  method: "GET" | "POST" | "PUT" | "DELETE";
  path: string;
  latencyLabel: string;
  description: string;
  requestSample: string;
  responseSample: string;
  architectureNote?: string;
}

export interface SiteSettingsDTO {
  id: string;
  fullName: string;
  brandMark: string;
  domainLabel: string;
  roleLabel: string;
  headline: string;
  bio: string;
  location: string;
  timezone: string;
  availabilityText: string;
  availabilityActive: boolean;
  email: string;
  phone: string;
  whatsappNumber: string;
  githubUsername: string;
  githubUrl: string;
  linkedinUrl: string;
  fiverrUrl: string;
  upworkUrl: string;
  calUrl: string;
  resumePdfUrl: string;
  defaultDesign: DesignStyle;
  allowDesignSwitch: boolean;
  defaultTheme: ThemeMode;
  defaultMotion: boolean;
  allowMotionToggle: boolean;
  sectionVisibility: SectionVisibility;
}

export interface ProjectScreenshotDTO {
  id: string;
  projectId: string;
  url: string;
  storagePath: string;
  alt: string;
  caption: string;
  isCover: boolean;
  sortOrder: number;
}

export interface ProjectDTO {
  id: string;
  slug: string;
  title: string;
  summary: string;
  description: string;
  caseStudyMd: string;
  category: string;
  badge: string;
  statusLabel: string;
  miniPreviewText: string;
  techStack: string[];
  githubUrl: string;
  liveUrl: string;
  apiPlayground: ApiPlaygroundConfig | null;
  bentoSpan: string;
  featured: boolean;
  enabled: boolean;
  sortOrder: number;
  screenshots: ProjectScreenshotDTO[];
}

export interface NoteDTO {
  id: string;
  slug: string;
  title: string;
  excerpt: string;
  contentMd: string;
  coverUrl: string;
  tags: string[];
  readMinutes: number;
  views: number;
  claps: number;
  published: boolean;
  createdAt: string;
}

export interface ExperienceDTO {
  id: string;
  role: string;
  company: string;
  location: string;
  periodLabel: string;
  badge: string;
  highlights: string[];
  visible: boolean;
  sortOrder: number;
}

export interface NowUpdateDTO {
  id: string;
  dateLabel: string;
  title: string;
  description: string;
  isCurrent: boolean;
  visible: boolean;
  sortOrder: number;
}

export interface TestimonialDTO {
  id: string;
  name: string;
  role: string;
  company: string;
  quote: string;
  visible: boolean;
  sortOrder: number;
}

export interface CertificationDTO {
  id: string;
  title: string;
  issuer: string;
  yearLabel: string;
  credentialUrl: string;
  visible: boolean;
  sortOrder: number;
}

export interface GitHubContributionDay {
  date: string;
  count: number;
  level: number; // 0..4
}

export interface GitHubPulseData {
  username: string;
  publicRepos: number;
  followers: number;
  languages: { name: string; pct: number }[];
  recentRepos: { name: string; language: string; url: string; updatedAt: string; homepage: string | null }[];
  totalContributions?: number;
  contributions?: GitHubContributionDay[];
  source: "live" | "fallback";
}
