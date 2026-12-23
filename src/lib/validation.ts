import { z } from "zod";

export const loginSchema = z.object({
  email: z.string().email("Enter a valid email"),
  password: z.string().min(1, "Password is required"),
});

export const contactSchema = z.object({
  name: z.string().trim().min(2, "Name is too short").max(100),
  email: z.string().trim().email("Enter a valid email").max(160),
  phone: z.string().trim().max(40).optional().default(""),
  subject: z.string().trim().min(3, "Subject is too short").max(160),
  message: z.string().trim().min(10, "Message must be at least 10 characters").max(4000),
  website: z.string().optional().default(""), // Honeypot trap
});

export const subscribeSchema = z.object({
  email: z.string().trim().email("Enter a valid email").max(160),
  website: z.string().optional().default(""), // Honeypot trap
});

export const projectSchema = z.object({
  title: z.string().trim().min(2).max(120),
  slug: z.string().trim().min(2).max(100).optional(),
  summary: z.string().trim().min(8).max(260),
  description: z.string().trim().min(10).max(2000),
  caseStudyMd: z.string().max(30000).default(""),
  category: z.enum(["laravel", "mern", "python", "other"]).default("laravel"),
  badge: z.string().trim().max(50).default("FULL-STACK"),
  statusLabel: z.string().trim().max(30).default("Live"),
  miniPreviewText: z.string().trim().max(120).default(""),
  techStack: z.union([z.string(), z.array(z.string())]).default([]),
  githubUrl: z.string().trim().max(300).optional().default(""),
  liveUrl: z.string().trim().max(300).optional().default(""),
  bentoSpan: z.enum(["7", "5", "4"]).default("4"),
  featured: z.boolean().default(true),
  enabled: z.boolean().default(true),
  sortOrder: z.number().int().min(0).max(999).default(0),
  apiPlayground: z
    .object({
      label: z.string().max(60),
      method: z.enum(["GET", "POST", "PUT", "DELETE"]),
      path: z.string().max(180),
      latencyLabel: z.string().max(24),
      description: z.string().max(400),
      requestSample: z.string().max(2000),
      responseSample: z.string().max(2000),
      architectureNote: z.string().max(200).optional(),
    })
    .nullable()
    .optional(),
});

export const noteSchema = z.object({
  title: z.string().trim().min(3).max(160),
  slug: z.string().trim().min(2).max(120).optional(),
  excerpt: z.string().trim().min(8).max(320),
  contentMd: z.string().trim().min(10).max(50000),
  coverUrl: z.string().trim().max(500).optional().default(""),
  tags: z.union([z.string(), z.array(z.string())]).default([]),
  published: z.boolean().default(true),
});

export const sectionVisibilitySchema = z.object({
  heroPortrait: z.boolean(),
  heroJsonCard: z.boolean(),
  heroMetrics: z.boolean(),
  heroResumeBtn: z.boolean(),
  heroPhoneWhatsapp: z.boolean(),
  techMarquee: z.boolean(),
  githubPulse: z.boolean(),
  projectsSection: z.boolean(),
  apiPlayground: z.boolean(),
  experienceSection: z.boolean(),
  educationCard: z.boolean(),
  nowFeed: z.boolean(),
  notesSection: z.boolean(),
  newsletterBar: z.boolean(),
  testimonialsSection: z.boolean(),
  certificationsSection: z.boolean(),
  contactSection: z.boolean(),
});

export const siteSettingsSchema = z.object({
  fullName: z.string().trim().min(2).max(120),
  brandMark: z.string().trim().min(1).max(6),
  domainLabel: z.string().trim().min(2).max(80),
  roleLabel: z.string().trim().min(2).max(140),
  headline: z.string().trim().min(2).max(140),
  bio: z.string().trim().min(10).max(800),
  location: z.string().trim().min(2).max(80),
  timezone: z.string().trim().min(2).max(60),
  availabilityText: z.string().trim().min(2).max(100),
  availabilityActive: z.boolean(),
  email: z.string().trim().email().max(160),
  phone: z.string().trim().max(40),
  whatsappNumber: z.string().trim().max(30),
  githubUsername: z.string().trim().max(60),
  githubUrl: z.string().trim().max(300),
  linkedinUrl: z.string().trim().max(300),
  fiverrUrl: z.string().trim().max(300).optional().default(""),
  upworkUrl: z.string().trim().max(300).optional().default(""),
  calUrl: z.string().trim().max(300).optional().default(""),
  resumePdfUrl: z.string().trim().max(500).optional().default("/resume.pdf"),
  defaultDesign: z.enum(["hybrid", "mono", "swiss", "glass"]),
  allowDesignSwitch: z.boolean(),
  defaultTheme: z.enum(["dark", "light"]),
  defaultMotion: z.boolean(),
  allowMotionToggle: z.boolean(),
  sectionVisibility: sectionVisibilitySchema,
});

export const analyticsEventSchema = z.object({
  sessionId: z.string().min(8).max(80),
  path: z.string().min(1).max(200),
  durationSeconds: z.number().int().min(0).max(7200).default(0),
  referrer: z.string().max(400).optional().default(""),
});

export const clickEventSchema = z.object({
  target: z.enum(["resume_download", "github", "live_demo", "whatsapp", "phone", "email", "cal", "fiverr", "upwork"]),
  meta: z.string().max(160).optional().default(""),
});
