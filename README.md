# Muhammad Shahroz Shahzad — Portfolio & Admin Studio

Modern full-stack engineering portfolio built with **Next.js 16 (App Router, TypeScript)**, **Tailwind CSS v4**, **Prisma**, **Supabase (PostgreSQL + Storage)**, **Motion**, **Recharts**, and **dual-email Contact (Gmail SMTP → Resend-ready)**.

## Key Features
- **4 Switchable Design Systems** (`Hybrid`, `Mono`, `Swiss`, `Glass`) with custom-styled dropdown, **Dark ↔ Light** mode cross-fading your matched moody dark/light studio portraits (`public/images/portrait-dark.jpg` & `portrait-light.jpg`), and **Motion ON / OFF** toggle (`⌘K` supported).
- **Admin Studio (`/admin`)** protected by single-owner `bcrypt` + HMAC-signed `HttpOnly` cookie session (`sessionVersion` revocation on password change):
  - **Analytics:** Page views, unique anonymous sessions, time-on-page (`sendBeacon` heartbeat), referrer, device/browser, geo, Resume download counter, CSV export, and Reset button (automatically excludes bots & your logged-in admin sessions).
  - **Projects & Screenshots:** Create/edit/reorder/feature/enable-disable/delete projects + multi-image uploader straight into Supabase Storage (`project-screenshots`). Bespoke architecture visuals render until screenshots are uploaded.
  - **Engineering Notes:** Markdown editor with live preview, cover upload, tags, Draft/Publish, view & clap counters, subscriber count.
  - **Messages Inbox:** Contact form inbox with Read/Unread/Archive/Delete and direct email replies.
  - **Site Settings:** Edit headline, bio, role, location, phone, email, availability pill, default design/theme/motion, Resume PDF uploader, Experience/Now/Testimonials/Certifications CRUD, and **17 per-block visibility switches** (hide GitHub Pulse, API Playground, Projects, Phone, etc. with zero redeploys).
- **Security & Production Hardening:** `proxy.ts` route guard + server-side `requireAdminSession()` on every Admin page/action/upload route, honeypot + sliding-window rate limits (swap in Upstash Redis for multi-region scale), `rehype-sanitize` Markdown rendering, strict upload MIME/size validation, dynamic `sitemap.xml`, `robots.txt`, `opengraph-image.tsx`, `JSON-LD`, `/privacy`, print-ready `/resume` (with your bundled `public/resume.pdf` fallback), and `/api/health`.

## Quick Start (Local Preview)
```bash
npm install
npm run dev
```
Open `http://localhost:3000`. Even before adding `.env` keys, the public site renders cleanly with seeded portfolio content (no 500 crashes).

## Connect Supabase All-in-One + Gmail SMTP
1. Copy `.env.example` to `.env`:
   ```bash
   cp .env.example .env
   ```
2. Create a free **[Supabase](https://supabase.com)** project:
   - Paste the **Transaction pooler** URL (port `6543`) into `DATABASE_URL` and **Direct/Session** URL (port `5432`) into `DIRECT_URL`.
   - Paste `NEXT_PUBLIC_SUPABASE_URL` and `SUPABASE_SERVICE_ROLE_KEY` (keep secret — server-only).
   - Run `supabase-setup.sql` once in the **Supabase SQL Editor** to create the `project-screenshots`, `note-covers`, and `resumes` Storage buckets.
3. Generate `SESSION_SECRET`:
   ```bash
   node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
   ```
4. Set `ADMIN_EMAIL` and `ADMIN_PASSWORD`, then push schema & seed:
   ```bash
   npx prisma db push
   npx tsx prisma/seed.ts
   ```
5. **Gmail SMTP Dual Email** (no custom domain needed):
   - Turn on **2-Step Verification** in your Google Account.
   - Generate a 16-character **App Password** and put it in `GMAIL_APP_PASSWORD` with `GMAIL_USER="shahrozshahzad17@gmail.com"`.
   - To upgrade later to **Resend** after verifying a custom domain, set `MAIL_PROVIDER="resend"`, `RESEND_API_KEY`, and `RESEND_FROM_EMAIL`.

## Prevent Supabase Free-Tier Pausing
Supabase free-tier projects pause after 7 days of inactivity. Add your deployed Vercel URL as a GitHub repo secret named `SITE_URL` to enable `.github/workflows/keep-alive.yml` (pings `/api/health` every 4 days).

## Deploy to Vercel
1. Push this repo to GitHub and import into Vercel.
2. Copy all variables from `.env` into **Vercel → Project Settings → Environment Variables**.
3. Set `NEXT_PUBLIC_SITE_URL` to your production URL (e.g., `https://shahroz.dev`).
