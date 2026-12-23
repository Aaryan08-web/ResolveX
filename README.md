<a id="top"></a>

<p align="center">
  <a href="https://resolvex.velourastores.in">
    <img src="docs/assets/banners/resolvex-hero.svg" alt="ResolveX — From Complaints to Change. Multilingual Civic Intelligence and Accountability Platform" width="100%" />
  </a>
</p>

<p align="center">
  <strong>Built by Team TechSpark</strong><br />
  <sub>BharatGen Embeddathon 2026 · IIT Bombay</sub>
</p>

<br />

<p align="center">
  <a href="https://resolvex.velourastores.in">
    <img src="docs/assets/buttons/live-demo.svg" alt="Launch Live Demo — ResolveX" width="340" height="72" />
  </a>
</p>

<p align="center">
  <a href="https://resolvex.velourastores.in"><strong>resolvex.velourastores.in</strong></a>
</p>

<br />

<p align="center">
  <a href="https://resolvex.velourastores.in/login">
    <img src="https://img.shields.io/badge/Citizen_Portal-Sign_In-2563EB?style=for-the-badge" alt="Citizen Portal" />
  </a>
  &nbsp;
  <a href="https://resolvex.velourastores.in/authority/demo">
    <img src="https://img.shields.io/badge/Government_Demo-Interactive_Preview-0D9488?style=for-the-badge" alt="Government Demo" />
  </a>
  &nbsp;
  <a href="https://resolvex.velourastores.in/evaluation">
    <img src="https://img.shields.io/badge/Evaluation-Benchmark_Metrics-7C3AED?style=for-the-badge" alt="Evaluation" />
  </a>
</p>

<br />

### Quick Start for Judges

| Portal | Link | What to Explore |
|---|---|---|
| **Citizen Portal** | [resolvex.velourastores.in/login](https://resolvex.velourastores.in/login) | Sign in to submit a multilingual report, test Param 2 matching, and track status updates. |
| **Government Demo** | [resolvex.velourastores.in/authority/demo](https://resolvex.velourastores.in/authority/demo) | No login required — inspect 5 consolidated reports, simulate status updates, and test coordination. |
| **Guided Walkthrough** | [resolvex.velourastores.in/demo](https://resolvex.velourastores.in/demo) | Step-by-step interactive walkthrough of the Powai water supply scenario. |

<sub>Note: Adding the new <code>/authority/demo</code> route to the live server requires pulling <code>main</code> and rebuilding on EC2; all other routes are live.</sub>

---

## Table of Contents

- [Overview](#overview) · [Live Demo](#live-demo) · [Project at a Glance](#project-at-a-glance)
- [Theme](#theme) · [Problem Statement](#problem-statement) · [Proposed Solution](#proposed-solution)
- [How It Works](#how-it-works) · [Architecture](#architecture) · [Core Features](#core-features)
- [Innovation](#innovation) · [Param 2 Intelligence](#param-2-intelligence) · [Technology Stack](#technology-stack)
- [Impact & Benefits](#impact--benefits) · [Evaluation](#evaluation) · [Deployment](#deployment)
- [Installation](#installation) · [Future Scope](#future-scope) · [Product Gallery](#product-gallery) · [Team](#team)

---

## Overview

<p>
  <img src="https://img.shields.io/badge/BharatGen_Embeddathon-2026-081633?style=flat-square" alt="BharatGen Embeddathon 2026" />
  <img src="https://img.shields.io/badge/IIT_Bombay-Techfest-2563EB?style=flat-square" alt="IIT Bombay Techfest" />
  <img src="https://img.shields.io/badge/Team-TechSpark-06B6D4?style=flat-square" alt="Team TechSpark" />
  <img src="https://img.shields.io/badge/Status-Hackathon_Prototype-995014?style=flat-square" alt="Hackathon Prototype" />
</p>

**ResolveX** is a multilingual civic intelligence and public accountability platform built for **PS 3 – Complaint Routing** at **BharatGen Embeddathon 2026 (Techfest, IIT Bombay)**.

Citizens report public infrastructure issues in their preferred language without needing to know which municipal department is responsible. ResolveX embeds each report with **BharatGen Param 2 Embedding 1B**, recommends the right civic department, identifies potentially duplicate reports across languages using semantic, geographic, and temporal checks, consolidates them into one actionable incident for government officers, preserves every citizen's individual tracking ID, and closes the loop through citizen-verified resolution tracking.

> **Disclaimer:** ResolveX is an independent hackathon prototype created by Team TechSpark. It has no official affiliation with or endorsement from any government body, BharatGen, or IIT Bombay.

<a id="live-demo"></a>

## Live Demo

| Experience | URL | Access |
|---|---|---|
| **Public Website** | [https://resolvex.velourastores.in](https://resolvex.velourastores.in) | Open |
| **Guided Interactive Demo** | [https://resolvex.velourastores.in/demo](https://resolvex.velourastores.in/demo) | Open (no sign-in required) |
| **Citizen Portal** | [https://resolvex.velourastores.in/login](https://resolvex.velourastores.in/login) | Email/Password or Google OAuth |
| **Government Portal** | [https://resolvex.velourastores.in/authority/login](https://resolvex.velourastores.in/authority/login) | Restricted to provisioned officer/admin accounts |
| **Evaluation Workbench** | [https://resolvex.velourastores.in/evaluation](https://resolvex.velourastores.in/evaluation) | Open |

## Project at a Glance

<p align="center">
  <img src="docs/assets/infographics/at-a-glance.svg" alt="ResolveX Project at a Glance Metrics" width="100%" />
</p>

> **Language Coverage Note:** The complaint input selector and landing-page explorer cover **23 languages** (English + 22 scheduled Indian languages). The full application interface is translated into **English, Hindi, and Marathi**, and the formal benchmark evaluates **English, Hindi, and Marathi** (36 queries per language).

[↑ Back to Top](#top)

---

## Theme

**Multilingual Civic Intelligence and Public Accountability** — making civic grievance reporting accessible across Indian languages while keeping municipal incident resolution transparent and verifiable.

## Problem Statement

**Official Problem Statement:** `PS 3 – Complaint Routing` — Sort citizen complaints into the correct department and identify repeated complaints irrespective of the language in which they are submitted.

<p align="center">
  <img src="docs/assets/infographics/problem-statement.svg" alt="Six Core Civic Routing Challenges and Powai Illustrative Example" width="100%" />
</p>

## Proposed Solution

<p align="center">
  <img src="docs/assets/infographics/solution-overview.svg" alt="Traditional Workflow vs ResolveX Illustrative Consolidation Workflow" width="100%" />
</p>

Every citizen complaint stays intact with its original text, language code, and unique tracking ID (`RX-YYYY-XXXXXX`). Duplicate detection never deletes citizen reports; instead, citizens confirm whether to join an active incident so officers work from one consolidated queue.

[↑ Back to Top](#top)

---

<a id="how-it-works"></a>

## How It Works & End-to-End Lifecycle

```mermaid
flowchart TD
    A["Submit Complaint (23 Input Languages)"] --> B["Validate Input, Auth & Attachment Ownership"]
    B --> C["Embed with BharatGen Param 2 (2048-dim)"]
    C --> D["Rank 9 Civic Departments (Cosine Similarity)"]
    C --> E["Retrieve Candidates via pgvector (≥ 0.72) & Past Fixes"]
    E --> F{"Duplicate Check: ≥ 0.78, ≤ 1 km / Locality, ≤ 7 Days?"}
    F -->|No| G["Create New Incident"]
    F -->|Yes| H{"Citizen Confirms Joining?"}
    H -->|No — Report Separately| G
    H -->|Yes| I["Server & DB Revalidation → Link to Existing Incident"]
    D --> J["Assign Department & Priority Queue"]
    G --> J
    I --> J
    J --> K["Government Officer Updates Status / Records Resolution"]
    K --> L["Sync All Linked Complaints + 1 Notification per Citizen"]
    L --> M{"Citizen Verification"}
    M -->|Disputed| J
    M -->|Confirmed| N["Verified Resolution Stored in Memory"]
```

## Architecture

<p align="center">
  <img src="docs/assets/architecture/architecture-workflow.svg" alt="ResolveX Multilayer System Architecture" width="100%" />
</p>

[↑ Back to Top](#top)

---

## Core Features

| Citizen Portal | Government Portal |
|---|---|
| **Multilingual Reporting:** 23 input languages; EN/HI/MR UI; device keyboard voice typing | **Role-Based Access:** Separate Citizen, Department Officer (scoped), and Admin roles via JWT `app_metadata` + RLS |
| **Smart Category Dropdown:** Searchable `Auto-detect using Param 2` + 9 departments; flags disagreements | **Consolidated Incident Groups:** One actionable item per incident with `report_count`, `unique_citizens`, and languages |
| **Location & Map Pinning:** Browser GPS, Leaflet + OpenStreetMap pin, manual locality fallback | **Original Report Inspection:** Expandable `View Original Reports` panel preserving every citizen text & tracking ID |
| **Private Photo Evidence:** Up to 3 images (JPG/PNG/WebP, ≤ 5 MB) in private Supabase Storage with signed URLs | **Cross-Department Coordination:** Links related faults (e.g., Water Supply ↔ Roads) via `authority_request_cross_department` |
| **Semantic Duplicate Suggestions:** Citizen-confirmed incident joining with server-side eligibility revalidation | **Resolution Recording & Memory:** Search historical fixes semantically across languages via Param 2 |
| **Individual Tracking & Verification:** Unique tracking IDs, live timelines, and Confirm/Dispute resolution loop | **Priority Queue, Map & Analytics:** Priority scoring, Leaflet hotspot map, emerging alerts, and Recharts analytics |
| **Accessibility & Community:** Text scaling, high contrast, reduced motion, Nearby Issues, Community confirmations | **Single-Action Sync:** Updating an incident syncs all linked complaints and sends 1 notification per distinct citizen |

[↑ Back to Top](#top)

---

## Innovation

<p align="center">
  <img src="docs/assets/infographics/innovation-highlights.svg" alt="Six Core Innovations in ResolveX" width="100%" />
</p>

| Dimension | Conventional Keyword Desk | ResolveX |
|---|---|---|
| **Language Handling** | Exact keyword/string rules per language | Zero-translation 2048-dim semantic matching across scripts |
| **Duplicate Handling** | Separate tickets or manual triage | Multi-signal check (`≥ 0.78`, `≤ 1 km`, `≤ 7d`) + citizen confirmation |
| **Citizen Traceability** | Duplicate tickets closed or merged away | Every citizen keeps their original report & unique tracking ID |
| **Cross-Department Faults** | Siloed queues | Suggests & tracks related department links without merging incidents |
| **Accountability** | One-way ticket closure | Citizen confirmation or dispute + searchable historical resolution memory |

[↑ Back to Top](#top)

---

<a id="param-2-intelligence"></a>

## BharatGen Param 2 Intelligence

<p>
  <img src="https://img.shields.io/badge/AI_Model-Param_2_Embedding_1B-0D9488?style=flat-square" alt="Param 2 Embedding 1B" />
  <img src="https://img.shields.io/badge/Vector_Dimensions-2048-2563EB?style=flat-square" alt="2048 Dimensions" />
  <img src="https://img.shields.io/badge/Matching-Cross--Lingual-081633?style=flat-square" alt="Cross-Lingual Matching" />
  <img src="https://img.shields.io/badge/Input_Languages-23-0D9488?style=flat-square" alt="23 Input Languages" />
</p>

**BharatGen Param 2 Embedding 1B (`param2-embedding`) is the sole AI model permitted and used in ResolveX.** ResolveX uses no generative LLM, no external translation API, no external reranker, and no speech-to-text API (voice typing uses the user's device keyboard).

<p align="center">
  <img src="docs/assets/infographics/semantic-deduplication.svg" alt="Param 2 Conceptual Vector Space and Duplicate Eligibility Flow" width="100%" />
</p>

### Exact Model & Matching Parameters (Verified in Code)

| Parameter | Value | Source |
|---|---|---|
| **Model & Dimension** | `param2-embedding` · `2048` dimensions | [src/lib/ai/param2/configuration.ts](src/lib/ai/param2/configuration.ts) |
| **Comparison Method** | Cosine similarity (pgvector `<=>` & TypeScript math) | [src/lib/ai/param2/similarity.ts](src/lib/ai/param2/similarity.ts) |
| **Candidate Pre-Filter** | `≥ 0.72` semantic similarity | [src/app/api/intelligence/analyze/route.ts](src/app/api/intelligence/analyze/route.ts) |
| **Duplicate Suggestion** | `≥ 0.78` similarity + `≤ 1 km` (or locality match) + `≤ 7 days` + citizen confirmation | [src/lib/intelligence/duplicate-detection.ts](src/lib/intelligence/duplicate-detection.ts) |
| **Submit Revalidation** | Rejects `resolved`/`disputed`, `> 7 days`, or `> 2.5 km` (rounded `approx_lat/lng`) joins | [src/lib/intelligence/civic-matching.ts](src/lib/intelligence/civic-matching.ts) |

### Complete Model-Call Disclosure

| Call Site | Purpose |
|---|---|
| [src/lib/intelligence/department-cache.ts](src/lib/intelligence/department-cache.ts) | Embeds the 9 canonical department descriptions once per model/dimension and caches vectors in memory. |
| [src/app/api/intelligence/analyze/route.ts](src/app/api/intelligence/analyze/route.ts) | Embeds incoming complaint text to rank departments, retrieve candidate incidents (`≥ 0.72`), and check past resolutions. |
| [src/app/api/complaints/submit/route.ts](src/app/api/complaints/submit/route.ts) | Validates semantic routing server-side and persists the 2048-dim complaint vector in Supabase `pgvector`. |
| [src/app/api/resolutions/record/route.ts](src/app/api/resolutions/record/route.ts) | Embeds verified authority resolution actions into `resolution_embeddings` for future retrieval. |
| [src/app/api/resolutions/search/route.ts](src/app/api/resolutions/search/route.ts) | Embeds search queries for cross-language resolution memory lookup (labels keyword fallback when offline). |
| [src/app/api/param2/embed/route.ts](src/app/api/param2/embed/route.ts) & [evaluation/](evaluation/) | Live diagnostic embedding endpoint and reproducible 108-query / 24-pair evaluation suite. |

[↑ Back to Top](#top)

---

## Technology Stack

<p>
  <img src="https://img.shields.io/badge/Next.js-15.5.31-111827?style=flat-square&amp;logo=nextdotjs" alt="Next.js 15" />
  <img src="https://img.shields.io/badge/React-19.1.0-087EA4?style=flat-square&amp;logo=react&amp;logoColor=white" alt="React 19" />
  <img src="https://img.shields.io/badge/TypeScript-5-3178C6?style=flat-square&amp;logo=typescript&amp;logoColor=white" alt="TypeScript" />
  <img src="https://img.shields.io/badge/Tailwind_CSS-4-06B6D4?style=flat-square&amp;logo=tailwindcss&amp;logoColor=white" alt="Tailwind CSS" />
  <img src="https://img.shields.io/badge/Supabase-PostgreSQL-096D58?style=flat-square&amp;logo=supabase" alt="Supabase" />
  <img src="https://img.shields.io/badge/pgvector-2048d-2563EB?style=flat-square&amp;logo=postgresql&amp;logoColor=white" alt="pgvector" />
</p>

<p align="center">
  <img src="docs/assets/infographics/technology-stack.svg" alt="ResolveX Technology Stack" width="100%" />
</p>

## Impact & Benefits

<p align="center">
  <img src="docs/assets/infographics/impact-benefits.svg" alt="ResolveX Impact and Benefits Across Stakeholders" width="100%" />
</p>

[↑ Back to Top](#top)

---

## Evaluation

<p>
  <img src="https://img.shields.io/badge/Routing_Accuracy-87.04%25_(94%2F108)-0D9488?style=flat-square" alt="Routing Accuracy" />
  <img src="https://img.shields.io/badge/Duplicate_F1-92.31%25-2563EB?style=flat-square" alt="Duplicate F1" />
  <img src="https://img.shields.io/badge/Recall%403-100%25_(108%2F108)-06B6D4?style=flat-square" alt="Recall@3" />
</p>

All metrics below are measured directly from [evaluation/actual_results.json](evaluation/actual_results.json) on our curated benchmark of **108 labelled queries** (36 English, 36 Hindi, 36 Marathi across 9 departments) and **24 labelled duplicate pairs**.

<p align="center">
  <img src="docs/assets/infographics/evaluation-results.svg" alt="ResolveX Evaluation Charts from actual_results.json" width="100%" />
</p>

| Metric | Param 2 Embedding 1B | Keyword Baseline | Notes |
|---|---:|---:|---|
| **Overall Routing Accuracy** | **87.04% (94 / 108)** | 33.33% (36 / 108) | **+58** correct queries (**+53.70 pp**) |
| **English / Hindi / Marathi** | **94.44%** / **83.33%** / **83.33%** | — | 34/36 EN · 30/36 HI · 30/36 MR |
| **Cross-Language Recall@3** | **100% (108 / 108)** | — | Excludes self-match on curated 36 scenario groups |
| **Duplicate Detection (at 0.78)** | **F1: 92.31%** | — | Precision **85.71%** · Recall **100%** · TP 12 · TN 10 · FP 2 · FN 0 |

- **Methodology & Limitations:** The 24-pair benchmark evaluates semantic cosine similarity alone; two distinct pairs exceeded `0.78`, demonstrating why the live application also enforces geographic proximity, a 7-day window, and citizen confirmation. Results cover English, Hindi, and Marathi on authored test queries; real-world municipal workloads and the remaining 20 input languages require native-speaker field validation.
- **Artifacts:** [Labelled Queries](evaluation/test_queries.json) · [Raw Predictions](evaluation/actual_results.json) · [Evaluation Report](evaluation/evaluation_report.md)

[↑ Back to Top](#top)

---

<a id="deployment"></a>

## Live Deployment

<p>
  <img src="https://img.shields.io/badge/AWS_EC2-Mumbai_t3.micro-081633?style=flat-square&amp;logo=amazonaws&amp;logoColor=white" alt="AWS EC2" />
  <img src="https://img.shields.io/badge/HTTPS-Let's_Encrypt-0D9488?style=flat-square" alt="HTTPS" />
  <img src="https://img.shields.io/badge/Process-PM2_%2B_Nginx-2563EB?style=flat-square" alt="PM2 and Nginx" />
</p>

<p align="center">
  <img src="docs/assets/architecture/deployment-topology.svg" alt="ResolveX AWS EC2 and Managed Services Topology" width="100%" />
</p>

- **Production URL:** [https://resolvex.velourastores.in](https://resolvex.velourastores.in)
- **Host:** AWS EC2 `t3.micro` (Asia Pacific – Mumbai, Ubuntu), Nginx reverse proxy with Let's Encrypt HTTPS, PM2 process manager running Next.js 15 on Node.js 22.
- **Managed Backends:** Supabase (PostgreSQL, `pgvector`, Auth, Google OAuth, private Storage) and BharatGen Param 2 API (`param2-embedding`).
- **Availability Note:** Live semantic inference depends on BharatGen competition API availability and time-limited hackathon credentials.

## Repository

This working repository is maintained at
[Aaryan08-web/ResolveX](https://github.com/Aaryan08-web/ResolveX).

The original Team TechSpark project is available at
[VedantDevTech/ResolveX](https://github.com/VedantDevTech/ResolveX).

[↑ Back to Top](#top)

---

<a id="installation"></a>

## Installation & Setup

<details>
<summary><strong>1. Prerequisites &amp; Local Installation</strong></summary>

- Node.js 22, npm, a Supabase project with `pgvector` enabled, and valid BharatGen Param 2 credentials.

```bash
git clone https://github.com/Aaryan08-web/ResolveX.git
cd ResolveX
npm install
cp .env.example .env.local
```

Run `npm run dev` and open `http://localhost:3000`.

</details>

<details>
<summary><strong>2. Environment Variables (Placeholders Only)</strong></summary>

Configure `.env.local` using [the environment template](.env.example). Never commit `.env.local` or expose secret keys to the client:

- `NEXT_PUBLIC_SUPABASE_URL` — Supabase project URL
- `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` — Supabase publishable/anon key
- `NEXT_PUBLIC_APP_URL` — `http://localhost:3000` (or production origin)
- `PARAM2_API_URL` — BharatGen embeddings endpoint
- `PARAM2_API_KEY` — Server-only BharatGen bearer token
- `PARAM2_MODEL` — `param2-embedding`
- `SUPABASE_SERVICE_ROLE_KEY` — Required only for server-side demo seeding/admin scripts

</details>

<details>
<summary><strong>3. Supabase Migrations (0001–0007) &amp; Authentication</strong></summary>

Apply all migrations in [supabase/migrations/](supabase/migrations/) in order:
1. `0001_initial_schema.sql` — Core tables, `pgvector`, and initial RLS
2. `0002_citizen_portal.sql` — Tracking IDs, private evidence storage, citizen RPCs
3. `0003_semantic_and_authority.sql` — Vector persistence, candidate matching, authority RPCs
4. `0004_phase6_intelligence.sql` — Resolution memory search & ranking fixes
5. `0005_final_hardening.sql` — Dispute summary & hardening
6. `0006_government_rbac_and_cross_connections.sql` — 3-role RBAC (`admin`, `department_officer`, `citizen`), strict department isolation, `incident_department_links`
7. `0007_phase9_consolidation_and_demo.sql` — `is_demo` isolation flags and single-notification-per-citizen synchronization

Enable Email/Password and (optionally) Google OAuth in Supabase Auth with `/auth/callback` allowed. To provision Government Admin or Department Officer accounts securely via `app_metadata`, follow [docs/GOVERNMENT_ACCOUNT_SETUP.md](docs/GOVERNMENT_ACCOUNT_SETUP.md).

</details>

<details>
<summary><strong>4. Demo Data Seeding, Reset &amp; Verification Tests</strong></summary>

```bash
# Seed 6 Mumbai demo scenarios with real Param 2 vectors (leaves IIT Bombay Hostel 12 empty)
node scripts/seed-demo-data.mjs

# Remove ONLY is_demo = true rows (never touches users or genuine complaints)
node scripts/reset-demo-data.mjs
# or run supabase/demo/reset_demo.sql in Supabase SQL Editor

# Verification suite
npm run lint
npm run typecheck
npm test
npm run build
```

Production deployment details (Nginx, PM2, Let's Encrypt) are documented in [docs/DEPLOYMENT.md](docs/DEPLOYMENT.md) and [docs/NGINX_EC2_EXAMPLE.conf](docs/NGINX_EC2_EXAMPLE.conf).

</details>

---

## Future Scope

<p align="center">
  <img src="docs/assets/infographics/future-roadmap.svg" alt="ResolveX Planned Future Scope and Roadmap" width="100%" />
</p>

All items above represent planned post-hackathon phases.

---

<a id="product-gallery"></a>

## Explore ResolveX — Product Gallery

> All screenshots below are real captures from the deployed ResolveX application using demonstration data (`DEMO-RX-2026-*`), with no personal credentials or private information.

### Featured — Public Landing Page & 23-Language Civic Grid

<p align="center">
  <a href="docs/assets/screenshots/01-landing-page.jpg">
    <img src="docs/assets/screenshots/01-landing-page.jpg" alt="ResolveX Landing Page with Mumbai Civic Grid and 23-Language Explorer" width="100%" />
  </a>
</p>

### Citizen & Government Portals

<table>
  <tr>
    <td width="50%" align="center">
      <a href="docs/assets/screenshots/02-citizen-dashboard.jpg">
        <img src="docs/assets/screenshots/02-citizen-dashboard.jpg" alt="Citizen Portal Dashboard" width="100%" />
      </a>
      <br />
      <sub><strong>Citizen Dashboard</strong> — Real-time counts, recent complaints, and quick actions.</sub>
    </td>
    <td width="50%" align="center">
      <a href="docs/assets/screenshots/05-my-complaints.jpg">
        <img src="docs/assets/screenshots/05-my-complaints.jpg" alt="Citizen My Complaints Table" width="100%" />
      </a>
      <br />
      <sub><strong>My Complaints</strong> — Individual tracking IDs, language badges, and incident links.</sub>
    </td>
  </tr>
  <tr>
    <td width="50%" align="center">
      <a href="docs/assets/screenshots/07-government-dashboard.jpg">
        <img src="docs/assets/screenshots/07-government-dashboard.jpg" alt="Government Admin Overview" width="100%" />
      </a>
      <br />
      <sub><strong>Government Admin Overview</strong> — City-wide queue, department breakdown, and coordination.</sub>
    </td>
    <td width="50%" align="center">
      <a href="docs/assets/screenshots/08-complaint-inbox.png">
        <img src="docs/assets/screenshots/08-complaint-inbox.png" alt="Authority Complaint Inbox" width="100%" />
      </a>
      <br />
      <sub><strong>Authority Complaint Inbox</strong> — Consolidated view with individual-report toggle.</sub>
    </td>
  </tr>
</table>

<details>
<summary><strong>Additional Planned Gallery Slots</strong></summary>

Additional workflow views (`03-report-issue.png`, `04-intelligent-matching.png`, `06-nearby-issues.png`, `08-incident-consolidation.png`, `09-cross-department.png`, `10-civic-analytics.png`, `11-resolution-memory.png`, `12-resolution-tracking.png`) are catalogued in [docs/assets/screenshots/README.md](docs/assets/screenshots/README.md).

</details>

[↑ Back to Top](#top)

---

<a id="team"></a>

## Team

<p align="center">
  <strong>TEAM TECHSPARK</strong><br />
  Vedant Chidrawar · Aaryan Chippa<br />
  <sub>BharatGen Embeddathon 2026 · Techfest, IIT Bombay · <a href="https://github.com/VedantDevTech/ResolveX">github.com/VedantDevTech/ResolveX</a></sub>
</p>

---

## Footer

<p align="center">
  <img src="docs/assets/banners/footer-banner.svg" alt="ResolveX Footer Banner" width="100%" />
</p>

<p align="center">
  <img src="https://img.shields.io/github/stars/VedantDevTech/ResolveX?style=flat-square&amp;color=2563EB" alt="GitHub stars" />
  <img src="https://img.shields.io/github/forks/VedantDevTech/ResolveX?style=flat-square&amp;color=06B6D4" alt="GitHub forks" />
  <img src="https://img.shields.io/github/last-commit/VedantDevTech/ResolveX?style=flat-square&amp;color=0D9488" alt="Last commit" />
  <img src="https://img.shields.io/github/repo-size/VedantDevTech/ResolveX?style=flat-square&amp;color=081633" alt="Repository size" />
  <img src="https://img.shields.io/github/contributors/VedantDevTech/ResolveX?style=flat-square&amp;color=2563EB" alt="Contributors" />
</p>

<p align="center">
  <a href="https://resolvex.velourastores.in">Live Website</a> ·
  <a href="https://github.com/VedantDevTech/ResolveX">GitHub</a> ·
  <a href="https://resolvex.velourastores.in/evaluation">Evaluation</a> ·
  <a href="#top">Back to Top</a>
</p>

<p align="center">
  <sub><strong>Disclaimer:</strong> ResolveX is an independent hackathon prototype developed by Team TechSpark. It has no official government affiliation or endorsement. Built with open-source libraries including Next.js, React, TypeScript, Tailwind CSS, Lucide Icons, Motion, Recharts, Leaflet, OpenStreetMap contributors, Zod, and Supabase.</sub>
</p>
