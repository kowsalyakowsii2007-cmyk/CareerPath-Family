# CareerPath Family – Student & Parent Career Counselling Platform

A bilingual (**English & தமிழ்**) full-stack web application that helps students and parents explore vocational education pathways together, compare courses, discover institute references, review transparently labelled scholarship information, discuss family concerns, and consult approved career counsellors.

---

## 1. Problem Statement & Objectives

### Problem Statement
Students completing 10th or 12th standard—and their parents—often lack structured, trustworthy, bilingual guidance on vocational education options (ITI, Diploma, Skill Certifications, and Apprenticeship routes). Course details, institute references, and scholarship information are scattered across multiple portals, while families rarely have a shared workspace to compare options, voice concerns, and reach approved counsellors.

### Objectives
- Provide a single, bilingual (English & Tamil) platform tailored to students, parents, counsellors, and administrators.
- Help students discover suitable vocational pathways through a 12-question career interest quiz and transparent recommendation explanations.
- Enable families to link accounts safely via a **Family Link Code**, compare courses, track parent concerns, discuss options, and vote on decisions without leaking data across families.
- Implement a role-verified Student → Counsellor counselling workflow gated by Admin approval.
- Maintain an honest, source-audited scholarship catalogue separating **Individual Scholarships**, **Government Scholarship Portals**, and **Skill Development and Training Programmes**, with zero fabricated eligibility claims.

---

## 2. Main Features & Modules

- **Homepage (`LandingView.tsx`)**: Modern **Soft Sage Green (`#E6EEE4` / `#EBF1E9`) + Cream (`#FBF8F1`) + White (`#FFFFFF`) + Dark Green (`#18382A` / `#214B39`)** theme with live summary counts, featured vocational pathways, transparency note, responsive header/footer, and bilingual toggle.
- **Role-Based Authentication (`AuthView.tsx`)**: Separate portal login checks for **Student**, **Parent**, **Counsellor**, and **Admin**, `scrypt` password hashing with random salt and timing-safe comparison, server-side session tokens, and fail-closed Admin approval enforcement (`pending` / `approved` / `rejected`).
- **Student Module (`StudentWorkspace.tsx`)**: Profile management, unique **Family Link Code**, parent link approval/rejection, **12-question bilingual career interest quiz** with recommendation rationale, saved course shortlist, family discussion & voting, counselling request submission, reply history, notifications, and optional server-side career chatbot.
- **Parent Module (`ParentWorkspace.tsx`)**: Link request via Student Family Link Code (privacy-gated until approved), linked student overview (quiz results & shortlist), side-by-side course comparison, parent concerns tracker (add/toggle/delete), family discussion thread, preference voting & final decision planning, and joint counselling requests.
- **Vocational Courses (`CoursesModule.tsx`)**: **14** seeded vocational trades (COPA, Electrician, Fitter, Welder, Draughtsman Civil, CHNM, Web Development, Digital Marketing, Graphic Design, Dairy Farming, Food Processing, Healthcare Assistant GDA, EV Service Technician, Solar PV Installer) with search, category filters, details modal, shortlist toggle, and side-by-side comparison table.
- **Institutes (`InstitutesModule.tsx`)**: **10** seeded institute entries (government references and clearly labelled illustrative private entries) filterable by district, type, and offered course.
- **Scholarships (`ScholarshipsModule.tsx`)**: **3-category catalogue** with **5** student-facing records and **1** admin-only demo record (`is_demo = 1`, hidden from students/public):
  - **Individual Scholarships**
  - **Government Scholarship Portals** (e.g., National Scholarship Portal — clearly framed as a multi-scheme platform, not a single scheme)
  - **Skill Development and Training Programmes** (e.g., Skill India Digital / PMKVY)
  - Transparent verification labels (`Not Yet Verified`, `Partially Verified`, `Verified`, `Outdated Information`) and honest eligibility wording (**"Check the official scheme rules"** whenever rules are unverified).
- **Counsellor Module (`CounsellorWorkspace.tsx`, `CounsellingThread.tsx`)**: Queue of student/parent requests, student history drawer, Accept / Reject / Complete actions, guidance reply composer with recommended courses, message thread, notifications, and profile editor.
- **Admin Module (`AdminWorkspace.tsx`, `AdminSourceAudit.tsx`)**: Live PostgreSQL dashboard statistics, Notifications tab for pending counsellor alerts, user management with counsellor Approve / Reject controls (rejecting an approved counsellor immediately revokes active sessions), CRUD management for courses/institutes/scholarships, shared requests viewer, and **Official Scholarship Source Audit** (4-state status, 8-field confirmation checklist, notification year, source URL, checked date, and audit notes).
- **Career Guidance Chatbot (`CareerChatbot.tsx`)**: Server-side Gemini API proxy (`POST /api/chat`) requiring authentication and `GEMINI_API_KEY`.

---

## 3. User Roles & Functionalities

| Role | Key Capabilities | Access Restrictions |
| --- | --- | --- |
| **Student** | Register/login, take 12-question quiz, browse/compare/shortlist courses, search institutes, review scholarships, approve parent link requests, post family discussions, vote, submit counselling requests, view replies & notifications | Cannot view other students' records, counsellor queues, or admin endpoints |
| **Parent** | Register/login, request link via Family Link Code, view linked student quiz/shortlist after approval, add/manage concerns, participate in family discussions & voting, submit joint counselling requests | Blocked before student approves link; strictly isolated from other families |
| **Counsellor** | Register with qualification/specialization/experience, wait for admin approval, log in after approval, view student requests & history, accept/reject/complete requests, send replies & recommended courses | Cannot sign in while `pending` or `rejected`; blocked from student login portal & all admin APIs |
| **Admin** | One-time setup via `ADMIN_PASSCODE` / claim-admin flow, view live DB stats & notifications, approve/reject counsellors, delete users (except self), manage courses/institutes/scholarships, run 4-state Scholarship Source Audit | Cannot register via public `/api/auth/register` endpoint |

---

## 4. Technology Stack & Dependencies

### Runtime Stack
- **Frontend**: React 19, TypeScript, Vite 8, Tailwind CSS v4 (`@tailwindcss/vite`), `lucide-react`
- **Backend**: Express 4 exported for Vercel Serverless (`api/index.ts`) and local Node.js dev/prod runner (`server.ts`), `tsx`, `dotenv`
- **Database**: **Neon PostgreSQL** via `pg` (connection pooling, verified SSL, parameterized `$1` queries, advisory-locked initialization). Original SQLite backup `data/careerpath.db` is preserved solely for migration.
- **AI Integration**: `@google/genai` (server-side only via `POST /api/chat`)

### `package.json` Dependencies
- **Production**: `@google/genai`, `@tailwindcss/vite`, `@vitejs/plugin-react`, `dotenv`, `express`, `lucide-react`, `pg`, `react`, `react-dom`, `vite`
- **Development**: `@types/express`, `@types/node`, `@types/pg`, `@types/react`, `@types/react-dom`, `autoprefixer`, `esbuild`, `tailwindcss`, `tsx`, `typescript`

---

## 5. System Architecture

```text
Browser (React 19 + Tailwind CSS v4 SPA, EN / தமிழ்)
        │  HTTP / JSON (Authorization: Bearer <session-token>)
        ▼
Vercel Edge / CDN (dist/ static SPA + rewrites via vercel.json)
        │  /api/* -> api/index.ts (Vercel Serverless Function)
        │  (Local dev: server.ts + Vite middleware on port 3000)
        ▼
Express Application (server/app.ts — no permanent listen() in serverless)
  ├── Health Endpoint (GET /api/health -> SELECT 1 on PostgreSQL)
  ├── Auth & RBAC Middleware (server/auth.ts — scrypt + PostgreSQL sessions)
  ├── REST API Routes (/api/meta, /api/auth/*, /api/courses, /api/institutes,
  │                    /api/scholarships, /api/student/*, /api/parent/*,
  │                    /api/counselling/*, /api/counsellor/*, /api/admin/*,
  │                    /api/notifications, /api/discussions, /api/chat)
        │
        ▼
Neon PostgreSQL (server/db.ts — pg Pool via DATABASE_URL)
  └── Seed Data (server/seedData.ts — 14 courses, 10 institutes, 6 scholarships, 12 quiz questions)
```

---

## 6. Database Information, Migration & Vercel Deployment

The active database is **Neon PostgreSQL** configured via `DATABASE_URL`. Tables, foreign keys, indexes, and default seed records are initialized idempotently by `ensureDatabaseInitialized()` in `server/db.ts` (protected by a PostgreSQL advisory transaction lock so concurrent serverless cold starts cannot race or duplicate seed data).

### Tables (15)
`app_settings`, `users`, `sessions`, `parent_student_links`, `courses`, `institutes`, `scholarships`, `quiz_results`, `favourites`, `discussions`, `counselling_requests`, `counselling_messages`, `parent_concerns`, `family_decisions`, `notifications`.

### Seeded Defaults
- `courses`: **14** vocational courses
- `institutes`: **10** institute references
- `scholarships`: **6** records (**5** student-facing across 3 categories + **1** admin-only demo record); all seeded records honestly start as `unverified` pending official source audit
- `users`: **0** (no hardcoded credentials or dummy accounts)

### SQLite-to-PostgreSQL Migration (`data/careerpath.db` Backup Preserved)
The original SQLite database at `data/careerpath.db` is **never deleted or modified**. The migration script opens it strictly read-only, copies all 15 tables inside a single PostgreSQL transaction, preserves exact IDs/password hashes/relationships, converts booleans and UTC timestamps, resets PostgreSQL `SERIAL` sequences, and verifies row counts and foreign-key integrity:
```bash
# Dry run (inspects source SQLite backup without writing to PostgreSQL)
npm run db:migrate -- --dry-run

# Full transactional migration into Neon PostgreSQL
DATABASE_URL="postgresql://..." npm run db:migrate

# Or initialize a fresh empty Neon PostgreSQL database with default seeds
DATABASE_URL="postgresql://..." npm run db:init
```

### Honest Data Policy
All 6 seeded scholarships remain marked **Not Yet Verified** (`unverified`) until an administrator checks the official government notification/website and completes the 8-field audit checklist. No record is automatically promoted to **Verified**.

---

## 7. Project Folder Structure

```text
.
├── .env.example                 # Secret-free environment variable template
├── .gitignore                   # Git exclusions (node_modules, dist, .env*, data/*.db*, *.zip)
├── README.md                    # Complete project documentation
├── bun.lock                     # Lockfile
├── index.html                   # HTML entry point & SEO meta tags
├── metadata.json                # App metadata & capabilities
├── package.json                 # Scripts & dependencies
├── server.ts                    # Express API server + Vite dev middleware + http.Server
├── tsconfig.json                # TypeScript configuration
├── vercel.json                  # Vercel build, /api/* serverless routing & SPA fallback
├── vite.config.ts               # Vite 8 config (import.meta.dirname, allowedHosts, DISABLE_HMR)
├── api/
│   └── index.ts                 # Vercel serverless entry point exporting Express app
├── data/                        # Backup SQLite database (data/careerpath.db, read-only during migration)
├── scripts/
│   ├── init-postgres.ts         # Idempotent PostgreSQL schema & default seed script
│   └── migrate-sqlite-to-postgres.ts # Safe SQLite -> PostgreSQL transactional migrator
├── server/
│   ├── app.ts                   # Shared Express app (PostgreSQL API routes, /api/health, error handler)
│   ├── auth.ts                  # Password hashing (scrypt), PostgreSQL sessions, RBAC guards
│   ├── db.ts                    # Neon PostgreSQL Pool, schema, advisory-locked seeding
│   ├── seedData.ts              # 14 courses, 10 institutes, 6 scholarships, 12 quiz questions
│   └── sqlite.d.ts              # Ambient declarations used only by scripts/migrate-sqlite-to-postgres.ts
└── src/
    ├── App.tsx                  # Main routing shell, public pages, workspace sidebar
    ├── api.ts                   # Fetch wrapper & safeExternalHref helper
    ├── i18n.ts                  # English & Tamil (தமிழ்) translation dictionary
    ├── index.css                # Tailwind CSS v4 theme & base styles
    ├── main.tsx                 # React entry point
    ├── types.ts                 # Shared TypeScript interfaces
    ├── assets/images/           # 4 bundled JPG assets for homepage & courses
    └── components/
        ├── AdminSourceAudit.tsx
        ├── AdminWorkspace.tsx
        ├── AuthView.tsx
        ├── CareerChatbot.tsx
        ├── CounsellingThread.tsx
        ├── CounsellorWorkspace.tsx
        ├── CoursesModule.tsx
        ├── InstitutesModule.tsx
        ├── LandingView.tsx
        ├── NotificationsPanel.tsx
        ├── ParentWorkspace.tsx
        ├── ScholarshipsModule.tsx
        ├── StudentWorkspace.tsx
        └── VerificationLabel.tsx
```

---

## 8. Installation, Configuration & Execution

### Prerequisites
- **Node.js v22+** (required if running `npm run db:migrate` against the SQLite backup)
- **npm**
- A **Neon PostgreSQL** database (`DATABASE_URL` pooled connection string)

### Setup
1. Install dependencies:
   ```bash
   npm install
   ```
2. Copy `.env.example` to `.env` and fill in values locally (never commit `.env`):
   ```bash
   cp .env.example .env
   ```
   Variables:
   - `DATABASE_URL` — **Required.** Neon PostgreSQL pooled connection string (`?sslmode=require`).
   - `GEMINI_API_KEY` — Optional; enables the authenticated `/api/chat` career guidance chatbot.
   - `ADMIN_PASSCODE` — Optional passcode protecting initial/override Admin setup.
   - `APP_URL` — Optional public hosted URL (used by Vite `allowedHosts` in preview).
   - `PORT` — Server port for local/standalone Node server only (defaults to `3000`).
   - `NODE_ENV` — `development` locally, `production` on Vercel.

### Initialize or Migrate PostgreSQL
```bash
npm run db:migrate   # Copies data/careerpath.db (read-only) -> PostgreSQL & verifies counts/FKs
npm run db:init      # Or initialize an empty PostgreSQL DB with default seeds
```

### Run in Development
```bash
npm run dev
```
Starts Express + Vite middleware on `http://localhost:3000` (binds `0.0.0.0:3000`).

### Type Check & Production Build
```bash
npm run lint    # tsc --noEmit
npm run build   # vite build -> dist/
npm start       # node server.ts (standalone Node serving dist/ when NODE_ENV=production)
```

### Deploy to Vercel (CLI)
1. Create a free Neon PostgreSQL project at `https://neon.tech` and copy its **pooled** `DATABASE_URL` connection string.
2. Run migration from your local project directory (with `DATABASE_URL` set in `.env`):
   ```bash
   npm run db:migrate
   ```
3. Authenticate and deploy with Vercel CLI:
   ```bash
   npx vercel login
   npx vercel link --project careerpath-family
   npx vercel env add DATABASE_URL production
   npx vercel env add GEMINI_API_KEY production   # optional
   npx vercel env add ADMIN_PASSCODE production   # optional
   npx vercel env add NODE_ENV production         # value: production
   npx vercel --prod
   ```
4. Verify `GET https://<your-domain>/api/health` returns `{"ok":true,"database":"postgresql","status":"connected"}`.

---

## 9. Screenshots (Placeholders for Submission)

| Screen | Placeholder |
| --- | --- |
| Homepage (Sage Green + Cream + White) | `docs/screenshots/01-homepage.png` *(capture manually)* |
| Sign In / Register / Admin Setup | `docs/screenshots/02-auth.png` *(capture manually)* |
| Student Dashboard & 12-Question Quiz | `docs/screenshots/03-student-dashboard.png` *(capture manually)* |
| Parent Linked View & Family Decisions | `docs/screenshots/04-parent-dashboard.png` *(capture manually)* |
| Counsellor Request Queue & Reply | `docs/screenshots/05-counsellor-dashboard.png` *(capture manually)* |
| Admin Dashboard & Source Audit | `docs/screenshots/06-admin-audit.png` *(capture manually)* |
| Mobile View (EN / தமிழ்) | `docs/screenshots/07-mobile-view.png` *(capture manually)* |

---

## 10. Known Limitations & Notes
- **Node.js SQLite warning**: Node v22 emits `ExperimentalWarning: SQLite is an experimental feature` on startup; this comes from Node's built-in module and does not affect database integrity.
- **Auth token storage**: Session tokens are stored in memory in `src/api.ts` (hardened against `localStorage`/XSS exposure), so refreshing the browser signs the user out.
- **Quiz length**: The implemented career interest quiz has **12** bilingual questions.
- **HMR in hosted preview**: The hosted platform sets `DISABLE_HMR=true` (`hmr: false`, `watch: null`); Vite's WebSocket server is attached to Express's HTTP server on port `3000` so upgrades return `101` without binding unreachable port `24678`.
- **Hosted browser verification**: Visual screenshots, Tamil wrapping checks across real mobile/tablet/desktop viewports, live Gemini replies, and authenticated hosted-preview console checks require manual browser testing.

---

## 11. Future Enhancements
- Persistent HTTP-only `SameSite` cookie sessions so logins survive browser refreshes.
- Expand the career interest quiz (e.g., from 12 to 18 questions) with downloadable PDF summary reports.
- Official verification workflow for remaining Tamil Nadu & Central Government schemes once latest circulars are reviewed.
- Scheduled counselling appointment slots and email/SMS reminders.
- Automated Playwright end-to-end visual regression tests across mobile, tablet, and desktop viewports.

---

## 12. Clean Source Code Export
To regenerate a clean source archive without `node_modules/`, `dist/`, runtime database files, caches, or secret `.env` files, exclude `node_modules`, `dist`, `data`, `.env` (keep `.env.example`), and `*.zip`.
