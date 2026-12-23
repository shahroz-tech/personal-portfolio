import type {
  CertificationDTO,
  ExperienceDTO,
  GitHubPulseData,
  NoteDTO,
  NowUpdateDTO,
  ProjectDTO,
  SectionVisibility,
  SiteSettingsDTO,
  TestimonialDTO,
} from "./types";

export const DEFAULT_SECTION_VISIBILITY: SectionVisibility = {
  heroPortrait: true,
  heroJsonCard: true,
  heroMetrics: true,
  heroResumeBtn: true,
  heroPhoneWhatsapp: true,
  techMarquee: true,
  githubPulse: true,
  projectsSection: true,
  apiPlayground: true,
  experienceSection: true,
  educationCard: true,
  nowFeed: true,
  notesSection: true,
  newsletterBar: true,
  testimonialsSection: false, // Hidden by default until owner adds real quotes
  certificationsSection: false, // Hidden by default until owner adds real certs
  contactSection: true,
};

export const DEFAULT_SETTINGS: SiteSettingsDTO = {
  id: "singleton",
  fullName: "Muhammad Shahroz Shahzad",
  brandMark: "MS",
  domainLabel: "shahroz.dev",
  roleLabel: "Software Engineer · Full-Stack & Backend Systems",
  headline: "Muhammad Shahroz Shahzad",
  bio: "I architect scalable multi-tenant Laravel APIs, Python Flask services, real-time MERN apps, and fast Next.js products backed by PostgreSQL, MongoDB & Redis.",
  location: "Lahore, PK",
  timezone: "Asia/Karachi",
  availabilityText: "Open to Full-Time & Freelance",
  availabilityActive: true,
  email: "shahrozshahzad17@gmail.com",
  phone: "0349-5898836",
  whatsappNumber: "923495898836",
  githubUsername: "shahroz-tech",
  githubUrl: "https://github.com/shahroz-tech",
  linkedinUrl: "https://www.linkedin.com/in/muhammad-shahroz-shahzad-595882295/",
  fiverrUrl: "",
  upworkUrl: "",
  calUrl: "",
  resumePdfUrl: "/resume.pdf",
  defaultDesign: "hybrid",
  allowDesignSwitch: true,
  defaultTheme: "dark",
  defaultMotion: true,
  allowMotionToggle: true,
  sectionVisibility: DEFAULT_SECTION_VISIBILITY,
};

export const DEFAULT_PROJECTS: ProjectDTO[] = [
  {
    id: "proj-multi-tenant",
    slug: "multi-tenant-api",
    title: "Multi-Tenant SaaS Backend",
    summary: "API-only multi-tenant backend with RBAC isolation, team invites, Stripe billing & Docker.",
    description:
      "API-only multi-tenant project management backend built with Laravel 12, strict tenant data isolation, role-based access control (RBAC), team invitations, API token auth, soft deletes, Stripe subscription billing, and Docker containerization.",
    caseStudyMd: `## Overview
A production-structured, API-only multi-tenant backend designed to let multiple organizations collaborate inside isolated workspaces with teams, projects, tasks, file uploads, activity logs, and subscription billing.

## Problem
Many SaaS starters mix authorization logic directly inside fat controllers, causing cross-tenant data leak risks and brittle billing flows as teams scale.

## Architecture & Engineering Decisions
- **Action / Service / Repository layers** keep HTTP controllers thin and business rules cleanly testable.
- **Strict Tenant Isolation & RBAC** enforced through middleware scopes and explicit permission gates.
- **Team Invitations & API Token Auth** with signed expiring tokens and soft deletes for safe auditing.
- **Stripe Subscription Integration** ready for tiered tenant billing and lifecycle webhooks.
- **Dockerized Runtime** for predictable local onboarding and CI/CD consistency.

## Tech Highlights
\`Laravel 12\` · \`REST APIs\` · \`RBAC\` · \`Stripe\` · \`Docker\` · \`Soft Deletes\` · \`Activity Logs\``,
    category: "laravel",
    badge: "LARAVEL 12 · DOCKER",
    statusLabel: "API Core",
    miniPreviewText: "POST /api/v1/teams/invite → 200 OK (34ms)",
    techStack: ["Laravel 12", "REST APIs", "RBAC", "Stripe", "Docker"],
    githubUrl: "https://github.com/shahroz-tech/Multi_Tenant_Backend",
    liveUrl: "",
    apiPlayground: {
      label: "Multi-Tenant (Laravel)",
      method: "POST",
      path: "/api/v1/tenants/acme/invitations",
      latencyLabel: "34ms",
      description:
        "Validates tenant ownership, enforces RBAC permission gates through Action & Service classes, issues a signed expiring token, and queues the invitation email.",
      requestSample: `{
  "email": "engineer@acme.io",
  "role": "developer",
  "permissions": ["projects.write", "tasks.assign"]
}`,
      responseSample: `{
  "status": "invited",
  "tenant_id": "tnt_01J9XK2M",
  "isolated_scope": true,
  "token_expires_in": "72h",
  "queued_via": "redis:horizon"
}`,
      architectureNote: "Controller → Action → Service → Repository · Soft Deletes · Docker",
    },
    bentoSpan: "7",
    featured: true,
    enabled: true,
    sortOrder: 0,
    screenshots: [],
  },
  {
    id: "proj-pos-system",
    slug: "pos-system",
    title: "POS System",
    summary: "Point-of-sale REST API in Python Flask paired with a fast single-page frontend.",
    description:
      "Full-stack point-of-sale platform powered by a Python Flask REST API backend and responsive SPA frontend covering product catalog management, cart checkout, SKU syncing, receipts, and sales tracking.",
    caseStudyMd: `## Overview
A modular point-of-sale system engineered with a clean Python Flask API backend decoupled from its JavaScript single-page frontend.

## Engineering Focus
- **RESTful Flask Blueprints** separating products, inventory, authentication, and order checkout.
- **Atomic Stock Updates** ensuring sales transactions safely decrement inventory quantities.
- **Decoupled SPA Frontend** delivering instant cart updates and low-latency checkout workflows.
- **Cloud Deployment** with the Flask API deployed directly on Vercel.`,
    category: "python",
    badge: "PYTHON FLASK API",
    statusLabel: "Live API",
    miniPreviewText: "Order #POS-4092 · PAID · SKU synced",
    techStack: ["Python", "Flask API", "JavaScript", "SPA", "REST"],
    githubUrl: "https://github.com/shahroz-tech/pos-system-backend",
    liveUrl: "https://pos-system-backend-steel.vercel.app",
    apiPlayground: {
      label: "POS API (Flask)",
      method: "POST",
      path: "/api/v1/orders/checkout",
      latencyLabel: "41ms",
      description:
        "Flask Blueprint validates cart SKUs, computes line totals, atomically deducts inventory counts, generates an invoice ID, and returns receipt JSON.",
      requestSample: `{
  "cashier_id": 12,
  "items": [
    { "sku": "SKU-402", "qty": 2 },
    { "sku": "SKU-118", "qty": 1 }
  ],
  "payment_method": "card"
}`,
      responseSample: `{
  "order_id": "POS-4092",
  "status": "PAID",
  "stock_updated": true,
  "receipt_total": 48.50,
  "backend": "python-flask-api"
}`,
      architectureNote: "Python Flask Blueprints · Atomic Stock · Decoupled SPA",
    },
    bentoSpan: "5",
    featured: true,
    enabled: true,
    sortOrder: 1,
    screenshots: [],
  },
  {
    id: "proj-paklabor",
    slug: "paklabor",
    title: "PakLabor (Final Year Project)",
    summary: "MERN marketplace with NLP-based worker profile ranking connecting construction labor with jobs.",
    description:
      "Full-stack MERN application built as my BS Software Engineering Final Year Project, connecting non-technical construction workers with employers through intuitive flows and NLP-powered profile ranking.",
    caseStudyMd: `## Overview
PakLabor bridges the gap between skilled construction workers and hiring clients with an accessible interface built for non-technical users.

## Core Contributions
- **Full-Stack MERN Architecture** (React.js, Node.js, Express.js, MongoDB, Tailwind CSS).
- **NLP Worker Profile Ranking** matching job descriptions against worker skills and experience profiles.
- **RESTful Backend APIs** backed by MongoDB schemas for workers, bookings, and reviews.
- **Vercel Frontend Deployment** with responsive mobile-first layouts.`,
    category: "mern",
    badge: "FYP · MERN + NLP",
    statusLabel: "Vercel",
    miniPreviewText: "NLP Match Score: 94% · Top Worker #1",
    techStack: ["React.js", "Node.js", "Express.js", "MongoDB", "NLP"],
    githubUrl: "https://github.com/shahroz-tech/pakLabour-frontend",
    liveUrl: "https://paklabour-frontend.vercel.app",
    apiPlayground: null,
    bentoSpan: "4",
    featured: true,
    enabled: true,
    sortOrder: 2,
    screenshots: [],
  },
  {
    id: "proj-e-learning",
    slug: "e-learning-platform",
    title: "E-Learning Platform",
    summary: "Scalable LMS with Laravel REST APIs, React interface, Redis caching & async queues.",
    description:
      "Full-featured learning management platform combining Laravel REST APIs, React learner and instructor views, Redis-backed caching and asynchronous job queues, plus structured admin controls.",
    caseStudyMd: `## Overview
An end-to-end e-learning system engineered for fast catalog browsing, clean course management, and responsive asynchronous processing.

## Key Engineering Highlights
- **Laravel REST API Layer** powering enrollment, lessons, quizzes, and admin reporting.
- **React Frontend** for smooth course consumption and responsive dashboards.
- **Redis Caching & Queues** offloading enrollment notifications, emails, and heavy tasks out of HTTP request cycles.`,
    category: "laravel",
    badge: "LARAVEL · REACT · REDIS",
    statusLabel: "LMS",
    miniPreviewText: "Queue: emails/certs · Redis HIT 92%",
    techStack: ["Laravel", "React", "Redis", "REST APIs", "MySQL"],
    githubUrl: "https://github.com/shahroz-tech",
    liveUrl: "",
    apiPlayground: {
      label: "LMS Queue (Redis)",
      method: "GET",
      path: "/api/v1/courses/featured?cache=redis",
      latencyLabel: "11ms",
      description:
        "Serves hot course catalog payloads from Redis cache while dispatching enrollment emails and certificate generation to asynchronous Horizon workers.",
      requestSample: `// Headers
Authorization: Bearer <token>
Accept: application/json`,
      responseSample: `{
  "cache": "HIT (redis)",
  "courses": 18,
  "active_queue_workers": 4,
  "pending_jobs": 0,
  "p95_response_ms": 14
}`,
      architectureNote: "Redis Cache · Horizon Async Queues · Laravel + React",
    },
    bentoSpan: "4",
    featured: true,
    enabled: true,
    sortOrder: 3,
    screenshots: [],
  },
  {
    id: "proj-shop-module",
    slug: "shop-module",
    title: "E-Commerce Shop Module",
    summary: "Modular Laravel 12 + React e-commerce system with Services, Repositories & Stripe.",
    description:
      "Modular e-commerce engine organized around Services, Repositories, and API Resources — supporting product catalogs, shopping cart, checkout, order management, Stripe payments, and an admin dashboard.",
    caseStudyMd: `## Overview
Designed to plug cleanly into larger SaaS or storefront ecosystems without entangling checkout, payment, and inventory logic.

## Architecture
- **Services, Repositories & API Resources** for predictable JSON contracts and testability.
- **Stripe Checkout & Order Lifecycle** handling cart → checkout → payment verification → order fulfillment.
- **Modern Storefront UI** with React / Tailwind CSS and dedicated admin product management.`,
    category: "laravel",
    badge: "LARAVEL · REACT · STRIPE",
    statusLabel: "Modular",
    miniPreviewText: "Cart → Checkout → Stripe Webhook OK",
    techStack: ["Laravel 12", "React", "Tailwind CSS", "Stripe", "Repositories"],
    githubUrl: "https://github.com/shahroz-tech/shop-module",
    liveUrl: "",
    apiPlayground: null,
    bentoSpan: "4",
    featured: true,
    enabled: true,
    sortOrder: 4,
    screenshots: [],
  },
  {
    id: "proj-greetings",
    slug: "greetings-chat-app",
    title: "Greetings Chat Application",
    summary: "Real-time MERN messaging app with live notifications powered by Socket.io & Pusher.",
    description:
      "Real-time messaging platform built on the MERN stack supporting live conversations, presence updates, and instant push notifications using Socket.io and Pusher.",
    caseStudyMd: `## Overview
A real-time communication build exploring persistent sockets, event channels, and responsive chat state synchronization across devices.

## Highlights
- Real-time bidirectional messaging with **Socket.io** and **Pusher** notifications.
- REST backend deployed cleanly on **Vercel** with modular message routes.`,
    category: "mern",
    badge: "REAL-TIME CHAT",
    statusLabel: "Socket.io",
    miniPreviewText: "WS Connected · Live channels active",
    techStack: ["MERN", "Socket.io", "Pusher", "REST APIs"],
    githubUrl: "https://github.com/shahroz-tech/greetings-backend",
    liveUrl: "https://greetings-backend.vercel.app",
    apiPlayground: null,
    bentoSpan: "4",
    featured: true,
    enabled: true,
    sortOrder: 5,
    screenshots: [],
  },
  {
    id: "proj-market-mgmt",
    slug: "market-management-system",
    title: "Market Management System",
    summary: "Object-oriented ASP.NET / C# management app with CRUD, invoice printing & SQL reporting.",
    description:
      "Web-based market management application engineered in C# / ASP.NET using clean object-oriented principles for CRUD operations, invoice printing, and database-driven operational reports.",
    caseStudyMd: `## Overview
Built to streamline retail inventory, sales invoicing, and periodic financial summaries using structured OOP design in C# and ASP.NET.`,
    category: "other",
    badge: "ASP.NET · C#",
    statusLabel: "Archive",
    miniPreviewText: "Invoice #1048 generated · SQL report OK",
    techStack: ["ASP.NET", "C#", "OOP", "SQL"],
    githubUrl: "https://github.com/shahroz-tech/MarketManagementSystem",
    liveUrl: "",
    apiPlayground: null,
    bentoSpan: "4",
    featured: false,
    enabled: true,
    sortOrder: 6,
    screenshots: [],
  },
  {
    id: "proj-booking-slots",
    slug: "booking-slots-and-showcases",
    title: "Booking Slots & BnB Virtuals",
    summary: "Responsive React booking slot validator and deployed Vercel web showcase apps.",
    description:
      "A collection of focused frontend builds deployed on Vercel, including a date/time booking slot selector with validation rules, slot limits, and persistent storage, plus modern client showcase layouts.",
    caseStudyMd: `## Overview
Focused UI/UX utilities demonstrating clean client-side validation, state persistence, and fast Vercel deployment workflows.`,
    category: "mern",
    badge: "REACT · VERCEL",
    statusLabel: "Live",
    miniPreviewText: "Slot lock valid · Persistent state OK",
    techStack: ["React.js", "JavaScript", "Tailwind CSS", "Vercel"],
    githubUrl: "https://github.com/shahroz-tech/booking_slots",
    liveUrl: "https://booking-slots-phi.vercel.app",
    apiPlayground: null,
    bentoSpan: "4",
    featured: false,
    enabled: true,
    sortOrder: 7,
    screenshots: [],
  },
];

export const DEFAULT_NOTES: NoteDTO[] = [
  {
    id: "note-multi-tenant-rbac",
    slug: "multi-tenant-rbac-laravel-12",
    title: "Multi-Tenant RBAC with Actions & Services in Laravel 12",
    excerpt: "How I isolate tenant data cleanly, model team invitations, and keep controllers razor-thin.",
    contentMd: `## Why Tenant Isolation Matters First

In any multi-tenant SaaS platform, a single unscoped query can expose one organization's private data to another. The safest architecture makes tenant scoping automatic rather than optional.

## The Layered Pattern I Use

1. **Middleware resolves the active tenant** from the authenticated token or route context.
2. **Global Eloquent scopes** enforce \`tenant_id\` constraints transparently across reads and writes.
3. **Action classes** encapsulate single business workflows (e.g., \`InviteTeamMemberAction\`).
4. **Service & Repository layers** separate domain coordination from persistence queries.

\`\`\`php
final class InviteTeamMemberAction
{
    public function execute(Tenant $tenant, InviteData $data): Invitation
    {
        return DB::transaction(function () use ($tenant, $data) {
            $invitation = $this->invitations->createForTenant($tenant, $data);
            SendTeamInviteJob::dispatch($invitation->id);
            return $invitation;
        });
    }
}
\`\`\`

## Key Takeaway

Combine **explicit policies**, **soft deletes for audit safety**, and **queued side effects** so every tenant API stays fast, predictable, and easy to review.`,
    coverUrl: "",
    tags: ["Laravel", "Architecture", "RBAC"],
    readMinutes: 5,
    views: 0,
    claps: 0,
    published: true,
    createdAt: "2026-12-10T10:00:00.000Z",
  },
  {
    id: "note-flask-pos-api",
    slug: "clean-pos-rest-api-python-flask",
    title: "Structuring a Clean POS REST API with Python Flask",
    excerpt: "Lessons from building SKU sync, order lifecycles, and fast decoupled SPA checkouts.",
    contentMd: `## Designing APIs for Checkout Speed

Point-of-sale interfaces are used continuously at counters where every extra 300ms feels sluggish. Keeping response payloads lean and structuring routes cleanly pays off immediately.

## Blueprint Organization

- \`auth/\` — cashier sessions & role guards
- \`catalog/\` — SKU lookup, pricing & stock quantities
- \`orders/\` — atomic checkout, stock deduction & receipts

## Reliability Checklist

Always validate stock availability inside the database transaction, return predictable HTTP status codes, and keep invoice numbering monotonic so receipt printing never duplicates IDs.`,
    coverUrl: "",
    tags: ["Python", "Flask", "REST"],
    readMinutes: 4,
    views: 0,
    claps: 0,
    published: true,
    createdAt: "2026-11-22T10:00:00.000Z",
  },
  {
    id: "note-redis-horizon-lms",
    slug: "speeding-up-lms-redis-queues",
    title: "Speeding Up an LMS Using Redis Queues & Caching",
    excerpt: "Offloading enrollment emails, PDF certificates, and heavy course queries off the HTTP cycle.",
    contentMd: `## Don't Block Checkout on Emails

Enrollment endpoints often do five things at once: record payment, enroll the learner, generate an invoice, send an email, and notify admins. Only the first two belong inside the synchronous HTTP request.

## Redis + Horizon in Practice

- Cache read-heavy **course catalogs** with short TTLs invalidated on admin update.
- Dispatch **welcome emails, reports, and certificates** to named Redis queues.
- Monitor retries, throughput, and failed jobs in **Laravel Horizon** instead of guessing what broke.

The result: snappy learner interactions and resilient background processing under traffic spikes.`,
    coverUrl: "",
    tags: ["Redis", "Horizon", "Performance"],
    readMinutes: 4,
    views: 0,
    claps: 0,
    published: true,
    createdAt: "2026-10-18T10:00:00.000Z",
  },
];

export const DEFAULT_EXPERIENCES: ExperienceDTO[] = [
  {
    id: "exp-techezm",
    role: "Software Developer",
    company: "Techezm",
    location: "Pakistan",
    periodLabel: "Oct 2026 – Present",
    badge: "Current Role",
    highlights: [
      "Build and automate full-stack website functionality using Next.js, MongoDB, and PostgreSQL (NoSQL & SQL).",
      "Develop features end-to-end across frontend UI, backend APIs, and database layers for client websites.",
    ],
    visible: true,
    sortOrder: 0,
  },
  {
    id: "exp-rev9",
    role: "Laravel Developer",
    company: "Rev9Solutions",
    location: "Pakistan",
    periodLabel: "Jul 2025 – May 2026",
    badge: "Previous",
    highlights: [
      "Developed and maintained scalable full-stack web applications and REST APIs in Laravel (PHP) supporting core business workflows.",
      "Applied OOP principles and design patterns (Services, Repositories, Actions) for clean, maintainable code.",
      "Implemented multi-tenant architecture with RBAC for secure data isolation across tenants.",
      "Integrated Stripe and third-party APIs; built TypeScript features, Redis/Horizon async queues, and GitLab CI/CD pipelines.",
      "Collaborated in Agile/Scrum sprints using Git, participating in sprint planning and code reviews.",
    ],
    visible: true,
    sortOrder: 1,
  },
];

export const DEFAULT_NOW_UPDATES: NowUpdateDTO[] = [
  {
    id: "now-1",
    dateLabel: "DEC 2026",
    title: "Shipping full-stack client builds at Techezm",
    description: "Deepening Next.js App Router, Supabase PostgreSQL, and hybrid SQL/NoSQL architectures.",
    isCurrent: true,
    visible: true,
    sortOrder: 0,
  },
  {
    id: "now-2",
    dateLabel: "OCT 2026",
    title: "Polishing POS & E-Learning architectures",
    description: "Refining Python Flask REST endpoints and Redis queue benchmarks for technical notes.",
    isCurrent: false,
    visible: true,
    sortOrder: 1,
  },
  {
    id: "now-3",
    dateLabel: "SEP 2026",
    title: "Built Laravel 12 multi-tenant starter",
    description: "RBAC isolation, team invitations, Stripe subscriptions, and Dockerized local workflow.",
    isCurrent: false,
    visible: true,
    sortOrder: 2,
  },
];

export const DEFAULT_TESTIMONIALS: TestimonialDTO[] = [];
export const DEFAULT_CERTIFICATIONS: CertificationDTO[] = [];

export const DEFAULT_GITHUB_PULSE: GitHubPulseData = {
  username: "shahroz-tech",
  publicRepos: 25,
  followers: 0,
  languages: [
    { name: "JavaScript / TS", pct: 44 },
    { name: "PHP / Laravel", pct: 20 },
    { name: "HTML / CSS", pct: 20 },
    { name: "Python", pct: 8 },
    { name: "C# / Liquid", pct: 8 },
  ],
  recentRepos: [
    { name: "bnbvirtuals", language: "HTML", url: "https://github.com/shahroz-tech/bnbvirtuals", updatedAt: "2026-10-15", homepage: "https://bnbvirtuals-gamma.vercel.app" },
    { name: "pos-system-backend", language: "Python", url: "https://github.com/shahroz-tech/pos-system-backend", updatedAt: "2026-09-07", homepage: "https://pos-system-backend-steel.vercel.app" },
    { name: "shop-module", language: "PHP", url: "https://github.com/shahroz-tech/shop-module", updatedAt: "2025-09-22", homepage: null },
    { name: "Multi_Tenant_Backend", language: "PHP", url: "https://github.com/shahroz-tech/Multi_Tenant_Backend", updatedAt: "2025-08-07", homepage: null },
    { name: "pakLabour-frontend", language: "JavaScript", url: "https://github.com/shahroz-tech/pakLabour-frontend", updatedAt: "2025-04-21", homepage: "https://paklabour-frontend.vercel.app" },
  ],
  source: "fallback",
};

export const TECH_STACK_MARQUEE = [
  "Next.js 16",
  "React.js",
  "TypeScript",
  "Tailwind CSS v4",
  "Laravel 12",
  "Python Flask API",
  "Node.js · Express",
  "Supabase PostgreSQL",
  "MongoDB",
  "Redis · Horizon",
  "Docker · Stripe",
  "Socket.io · Pusher",
  "GitLab CI/CD",
  "REST APIs · RBAC",
];
