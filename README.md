# ResolveX — Multilingual Civic Intelligence & Accountability Platform

**From Complaints to Change.**  
*Every Voice Connected. Every Issue Understood.*

Built by **Team TechSpark** for **BharatGen Embeddathon 2026** at **Techfest, IIT Bombay** (Problem Statement 3 — Complaint Routing).  
Official GitHub Repository: [https://github.com/VedantDevTech/ResolveX](https://github.com/VedantDevTech/ResolveX)

> **Important Notice:** ResolveX is an independent hackathon prototype. It is not an official government application and is not affiliated with or endorsed by any government body, BharatGen, or IIT Bombay.

---

## 1. Problem Statement, Real-World Use Case & Target Audience

- **Problem Statement (PS 3 — Complaint Routing):** Sort citizen complaints into the correct civic department and identify repeated complaints irrespective of the language in which they are submitted.
- **Target Audience:** Citizens across India (including elderly residents and regional-language speakers unfamiliar with municipal department structures), community groups, and municipal civic authorities.
- **Innovation:** ResolveX uses **BharatGen Param 2 Embedding 1B** (`param2-embedding`, `2048d`) as its **sole** AI model—combining cross-lingual vector representations with deterministic geographic proximity, temporal windows, statistical trend baselines, and citizen verification workflows. No generative AI, external translation APIs, or third-party speech APIs are used.

## 2. Implemented Features (Phases 1 – 7)

- **Public Experience (`/`, `/demo`, `/evaluation`, `/technology`, `/about`, `/privacy`, `/terms`, `/accessibility`):**
  - Mumbai civic hero demonstration (`Powai, Mumbai`) with an interactive **Explore 23 Languages** explorer (all 22 scheduled Indian languages + English, including RTL support for Kashmiri, Sindhi, and Urdu).
  - Full UI translations in **English**, **हिन्दी (Hindi)**, and **मराठी (Marathi)** with Light/Dark themes and accessibility controls (text scale, high contrast, reduced motion).
  - 8-stage **Guided Judge Walkthrough** on `/demo` (works without login or live API expiry).
  - Interactive **Model Evaluation Explorer** on `/evaluation` displaying live-measured 108-query and 24-pair benchmarks.
- **Authentication & RBAC (`/login`, `/signup`, `/forgot-password`, `/reset-password`, `/onboarding`, `/authority/login`, `/auth/callback`):**
  - Cookie-based Supabase SSR authentication (`@supabase/ssr`) with Google OAuth 2.0 and email/password.
  - Authoritative `public.profiles.onboarding_completed` enforcement and strict separation between citizen and authority roles (`app_metadata.role`).
- **Citizen Portal (`/dashboard`, `/report`, `/complaints`, `/complaints/[id]`, `/track`, `/nearby`, `/community`, `/resolutions`, `/knowledge`, `/notifications`, `/profile`, `/settings`):**
  - 4-step `/report` wizard with 23-language input, OS keyboard dictation support, GPS + Leaflet/OpenStreetMap pin, private Supabase Storage photo upload (`<=5 MB`, magic-byte verified), Param 2 department routing, connected department hints, recurring issue discovery (*Similar Issues Previously Reported*), semantic duplicate discovery, and atomic `RX-YYYY-NNNNNN` tracking ID generation.
- **Authority Portal (`/authority/dashboard`, `/authority/complaints`, `/authority/incidents`, `/authority/priority`, `/authority/resolutions`, `/authority/map`, `/authority/alerts`, `/authority/analytics`):**
  - Complaint inbox, incident grouping, status & department updates (separating citizen-safe public notes from private internal notes), explainable priority overrides, Param 2 semantic resolution memory, Leaflet hotspot map, statistical emerging alerts, and Recharts analytics.

## 3. Every AI Model Call & Purpose

All AI calls route exclusively through `src/lib/ai/param2/client.ts` using **BharatGen Param 2 Embedding 1B (`param2-embedding`, `2048d`)**:

| Call Site | Purpose |
|---|---|
| `getCachedDepartmentVectors()` (`src/lib/intelligence/department-cache.ts`) | Embeds the 9 canonical civic department descriptions once per `model:dimension` and caches them in server memory. |
| `POST /api/intelligence/analyze` | Embeds incoming complaint text (`2048d`), ranks departments via cosine similarity, queries `match_candidate_incidents` (`pgvector`) for duplicate discovery, and queries `match_similar_resolutions` for recurring problem discovery. |
| `POST /api/complaints/submit` | Validates department routing server-side and persists the complaint's `2048d` embedding into `public.complaint_embeddings`. |
| `POST /api/resolutions/record` | Authority-only endpoint that embeds verified resolution actions and stores them in `public.resolution_embeddings`. |
| `POST /api/resolutions/search` | Cross-language semantic retrieval over `public.resolution_embeddings` (with labelled conventional keyword fallback). |
| `POST /api/param2/embed` | Authenticated, rate-limited diagnostic endpoint for `/evaluation`. |
| Evaluation scripts (`evaluation/actual_results.json`) | Offline batch evaluation of 108 labelled queries and 24 duplicate pairs against `param2-embedding`. |

## 4. Measured Evaluation Results (108 Queries: EN / HI / MR)

- **Tested Languages:** English (`36`), Hindi (`36`), Marathi (`36`) across `9` departments and `6` difficult categories (`evaluation/test_queries.json`).
- **Department Classification Accuracy:** **87.04% (`94/108`)** vs. **33.33% (`36/108`)** conventional keyword baseline (`94.44%` EN, `83.33%` HI, `83.33%` MR).
- **Cross-Language Retrieval Recall@3 (excluding self-matches):** **100.0% (`108/108`)**.
- **Duplicate Detection (`24` labelled pairs, threshold `0.78`):** Precision `0.8571`, Recall `1.0000`, F1 `0.9231`.
- **Average Batch Latency:** `1427 ms` (`27` queries/batch).

See [EVALUATION.md](EVALUATION.md) and [evaluation/evaluation_report.md](evaluation/evaluation_report.md).

## 5. Installation, SQL Migrations & Authority Provisioning

```bash
npm install
cp .env.example .env.local
# Populate NEXT_PUBLIC_SUPABASE_URL, NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY,
# PARAM2_API_KEY, PARAM2_API_URL, and PARAM2_MODEL in .env.local
npm run dev
```

Apply all 5 incremental SQL migrations in order in the **Supabase SQL Editor**:
1. `supabase/migrations/0001_initial_schema.sql`
2. `supabase/migrations/0002_citizen_portal.sql`
3. `supabase/migrations/0003_semantic_and_authority.sql`
4. `supabase/migrations/0004_phase6_intelligence.sql`
5. `supabase/migrations/0005_final_hardening.sql`

### Provisioning an Authority Account (Trusted Server-Side Procedure)
Ordinary citizens cannot self-assign authority privileges. To provision a verified authority account:
1. Create or locate the user in **Supabase Dashboard → Authentication → Users**.
2. Using the Supabase Admin API (`service_role` key on a trusted server/CLI, never in frontend code), set `app_metadata`:
   ```json
   { "role": "authority" }
   ```
3. Update `public.profiles` for that user's UUID (`role = 'authority'`).

## 6. Deployment & Scripts

- **Health Check:** `GET /api/health`
- **EC2 Readiness:** See [docs/DEPLOYMENT.md](docs/DEPLOYMENT.md), [ecosystem.config.cjs](ecosystem.config.cjs), and [docs/NGINX_EC2_EXAMPLE.conf](docs/NGINX_EC2_EXAMPLE.conf) (EC2 deployment remains paused until instructed).
- **Scripts:** `npm run dev` | `npm run build` | `npm run lint` | `npm run typecheck` | `npm test`

## 7. Privacy, Limitations & Open-Source Credits

- **Privacy:** Private citizen profiles and exact coordinates (`private_lat`/`private_lng`) are separated from public locality-aggregated incidents; private photo evidence is stored in a non-public Supabase Storage bucket with signed URLs.
- **Limitations:** Full UI translations cover EN/HI/MR; the 23-language hero demo is illustrative; live Param 2 API access expires after the competition window (replayable via `/demo` and `/evaluation`).
- **Credits:** Next.js, React, Tailwind CSS, Supabase, Leaflet, OpenStreetMap, Recharts, Lucide React, Motion, React Hook Form, Zod, Vitest.
