# ResolveX — Multilingual Civic Intelligence & Accountability Platform

**From Complaints to Change.**  
*Every Voice Connected. Every Issue Understood.*

Built by **Team TechSpark** for **BharatGen Embeddathon 2026** at **Techfest, IIT Bombay** (Problem Statement 3 — Complaint Routing).  
Official GitHub Repository: [https://github.com/VedantDevTech/ResolveX](https://github.com/VedantDevTech/ResolveX)

> **Important Notice:** ResolveX is an independent hackathon prototype. It is not an official government application and is not affiliated with or endorsed by any government body, BharatGen, or IIT Bombay.

---

## Problem Statement & Proposed Solution

Citizens across India face fragmented civic grievance portals where complaints submitted in regional languages are difficult to route to the right department or connect with identical reports from neighbours. **ResolveX** uses **BharatGen Param 2 Embedding 1B** (`param2-embedding`, `2048d`) as its sole semantic engine—paired with deterministic geographic, temporal, and statistical rules—to route complaints, surface cross-language duplicates, group shared incidents, and retrieve verified historical resolutions.

## Implemented Phases (Phase 1 – Phase 5)

- **Phase 1 & 1.1:** Next.js 15 App Router, strict TypeScript, Tailwind CSS v4, original ResolveX SVG brand identity, Light/Dark themes, `en`/`hi`/`mr` UI, and Mumbai 23-language hero explorer.
- **Phase 2:** Supabase SSR cookie auth (`/login`, `/signup`, `/forgot-password`, `/reset-password`, `/auth/callback`, Google OAuth), authoritative `public.profiles` onboarding (`/onboarding`), and RLS-enforced PostgreSQL + pgvector migrations (`0001_initial_schema.sql`).
- **Phase 3 (Verified Live):** Official BharatGen `param2-embedding` (`2048d`) server-only REST client (`src/lib/ai/param2/client.ts`), department vector caching (`src/lib/intelligence/department-cache.ts`), rate-limited API routes (`/api/param2/status`, `/api/param2/embed`, `/api/intelligence/analyze`), and 108-query evaluation (`evaluation/`).
- **Phase 4 (Citizen Portal):** Operational `/dashboard`, 4-step `/report` wizard (23-language input, Leaflet + OpenStreetMap, private Supabase Storage photo upload, semantic matching & duplicate discovery, atomic `RX-YYYY-NNNNNN` tracking ID), `/complaints`, `/complaints/[id]`, `/track`, `/nearby`, `/community`, `/resolutions`, `/knowledge`, `/notifications`, `/profile`, and `/settings`.
- **Phase 5 (Authority Portal):** Role-protected `/authority/dashboard`, `/authority/complaints` (Inbox), `/authority/incidents` (status & department updates), `/authority/priority` (explainable scoring + authorised overrides), `/authority/resolutions` (record resolutions & search memory), `/authority/map`, `/authority/alerts` (statistical trend detection), and `/authority/analytics`.

## Every AI Model Call & Purpose

| Endpoint / Function | Model | Purpose |
|---|---|---|
| `getCachedDepartmentVectors()` | `param2-embedding` | Embeds the 9 canonical civic department descriptions once per `model:dimension` and caches in server memory. |
| `POST /api/intelligence/analyze` | `param2-embedding` | Embeds incoming complaint text (`2048d`), ranks departments by cosine similarity, and queries `match_candidate_incidents` (`pgvector`) for multi-signal duplicate discovery. |
| `POST /api/complaints/submit` | `param2-embedding` | Validates department recommendation server-side and persists the complaint's `2048d` embedding into `public.complaint_embeddings`. |
| `POST /api/param2/embed` | `param2-embedding` | Authenticated, rate-limited diagnostic endpoint for `/evaluation`. |

## Measured Live Evaluation Summary (108 Queries: EN / HI / MR)

- **Department Classification Accuracy:** **87.04% (`94/108`)** vs. **33.33%** conventional keyword baseline (`94.44%` EN, `83.33%` HI, `83.33%` MR).
- **Cross-Language Retrieval Recall@3:** **100.0% (`108/108`)**.
- **Duplicate Detection (24 labelled pairs, threshold `0.78`):** Precision `0.8571`, Recall `1.0000`, F1 `0.9231`.
- **Average Batch Latency:** `1427 ms` (27 queries/batch).

See [EVALUATION.md](EVALUATION.md) and [evaluation/evaluation_report.md](evaluation/evaluation_report.md) for full details.

## Installation & Database Setup

```bash
npm install
cp .env.example .env.local
npm run dev
```

Apply the incremental SQL migrations in order in your **Supabase SQL Editor**:
1. `supabase/migrations/0001_initial_schema.sql`
2. `supabase/migrations/0002_citizen_portal.sql`
3. `supabase/migrations/0003_semantic_and_authority.sql`

### Scripts
- `npm run dev` — Start development server
- `npm run build` — Production build
- `npm run lint` — Run ESLint
- `npm run typecheck` — Run `tsc --noEmit`
- `npm test` — Run Vitest unit tests

## Open-Source Credits
- [Next.js](https://nextjs.org/), [React](https://react.dev/), [Tailwind CSS](https://tailwindcss.com/), [Supabase](https://supabase.com/), [Leaflet](https://leafletjs.com/), [OpenStreetMap](https://www.openstreetmap.org/), [Recharts](https://recharts.org/), [Lucide React](https://lucide.dev/), [Motion](https://motion.dev/), [React Hook Form](https://react-hook-form.com/), [Zod](https://zod.dev/), [Vitest](https://vitest.dev/).
