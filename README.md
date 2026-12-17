<p align="center">
  <img width="100%" alt="ResolveX — From Complaints to Change." src="https://capsule-render.vercel.app/api?type=waving&amp;color=0:081633,100:10665F&amp;height=220&amp;section=header&amp;text=ResolveX&amp;fontSize=78&amp;fontColor=FFFFFF&amp;fontAlignY=37&amp;desc=From%20Complaints%20to%20Change.&amp;descSize=22&amp;descAlignY=60" />
</p>

<p align="center"><strong>Team TechSpark · BharatGen Embeddathon 2026 · Techfest, IIT Bombay</strong></p>

<p align="center">
  <img alt="BharatGen Param 2 Embedding 1B" src="https://img.shields.io/badge/BharatGen-Param_2_Embedding_1B-087F75?style=flat-square" />
  <img alt="Next.js 15" src="https://img.shields.io/badge/Next.js-15-111827?style=flat-square&amp;logo=nextdotjs" />
  <img alt="TypeScript" src="https://img.shields.io/badge/TypeScript-3178C6?style=flat-square&amp;logo=typescript&amp;logoColor=white" />
  <img alt="Supabase and pgvector" src="https://img.shields.io/badge/Supabase-pgvector-096D58?style=flat-square&amp;logo=supabase" />
  <img alt="Hackathon prototype" src="https://img.shields.io/badge/Status-Prototype-995014?style=flat-square" />
</p>

# ResolveX · Multilingual Civic Intelligence & Accountability Platform

Three neighbours report the same pothole in three languages. Who should fix it? How can the city avoid sending three crews? And who checks that the repair worked?

**ResolveX** recommends a civic department, connects related reports to a shared incident and lets each resident confirm or dispute the outcome.

[Solution](#proposed-solution) · [Architecture](#architectural-workflow) · [Innovation](#innovation) · [Benchmarks](#benchmark-results) · [Setup](#run-locally) · [Roadmap](#future-scope)

## Theme

| | |
|---|---|
| **Theme** | Multilingual access to civic services and public accountability |
| **Challenge** | BharatGen Embeddathon 2026 · Techfest, IIT Bombay |
| **Problem statement** | PS 3 · Complaint Routing |
| **Team** | TechSpark |
| **Intended users** | Residents, community groups, department officers and municipal administrators |

ResolveX is an independent hackathon prototype. It has no official affiliation with or endorsement from any government body, BharatGen or IIT Bombay.

## Problem statement

Route citizen complaints to the right department and identify repeated reports even when residents use different languages. Two complications matter in practice. A single water leak can damage a road, and two nearly identical pothole reports can describe different streets.

## Proposed solution

Consider three reports submitted near the same junction in Powai, Mumbai, on the same morning.

| Language | Example complaint |
|---|---|
| English | There’s a large pothole near Powai Lake. |
| हिन्दी | पवई झील के पास सड़क पर बड़ा गड्ढा है। |
| मराठी | पवई तलावाजवळ रस्त्यावर मोठा खड्डा आहे. |

ResolveX compares the meaning of each report with nine department descriptions. **Roads and Infrastructure** is the expected destination in this example. If the reports also match in place and time, residents can confirm that they refer to the same incident. Each complaint retains its own tracking ID.

| Workspace | What people can do |
|---|---|
| **Citizen** | Submit a four-step report with a category, GPS location or map pin and optional private photo. Track progress, explore nearby incidents, receive updates and review the repair. |
| **Department officer** | Review assigned incidents, coordinate with related departments, adjust priority with a reason, record actions and separate public updates from internal notes. |
| **Government admin** | Review activity across departments, inspect hotspot maps and emerging alerts, compare performance and follow disputed resolutions. |

**Department coverage** includes Water Supply, Roads and Infrastructure, Electricity and Streetlights, Sanitation and Waste Management, Drainage and Sewage, Public Transport, Parks and Public Spaces, Public Health and Hygiene, and Other Civic Services.

**Language and access** • The explorer covers English and all 22 scheduled Indian languages. The full interface supports English, Hindi and Marathi. Accessibility options include text scaling, high contrast, reduced motion and light or dark themes.

## Architectural workflow

```mermaid
flowchart TD
    A["Citizen report"] --> B["Next.js API · validate input and session"]
    B --> C["Param 2 · embed complaint"]
    C --> D["Rank department profiles"]
    C --> E["pgvector · search incidents and past fixes"]
    E --> F{"Similar, nearby and recent?"}
    F -->|Yes| G{"Citizen confirms match?"}
    F -->|No| H["New incident"]
    G -->|No| H
    G -->|Yes| I["Revalidate and link report"]
    D --> J["Department review"]
    H --> J
    I --> J
    J --> K["Record resolution and notify citizen"]
    K --> L{"Citizen review"}
    L -->|Disputed| J
    L -->|Confirmed| M["Verified outcome"]
    classDef action fill:#104957,stroke:#62d9c6,color:#fff
    class A,C,J,M action
```

A **complaint** belongs to a resident. An **incident** groups reports about the same physical problem. A **resolution** records what an officer did and gives residents a chance to challenge the result.

## Innovation

| Design choice | How it works |
|---|---|
| Cross-language routing | Param 2 converts complaints and department descriptions into 2,048-dimensional vectors. Cosine similarity ranks the departments. The server caches department vectors. |
| Human review of routing | If a citizen chooses a different category, ResolveX keeps that choice, shows the model recommendation and flags the disagreement for review. |
| Location-aware duplicate suggestions | Vector search retrieves candidates at **0.72** similarity. A suggestion requires **≥ 0.78**, a report within **7 days** and a distance of **≤ 1 km** or a matching locality when coordinates are unavailable. |
| Confirmation before linking | The citizen decides whether to join. The server checks eligibility again and rejects resolved or disputed incidents. |
| Cross-department coordination | A water leak that damages a road can connect Water Supply and Roads officers through one incident. |
| Resolution memory | Officers can search earlier fixes by meaning across languages. Related historical cases help distinguish a recurring problem from an active duplicate. |

See the [routing code](src/lib/intelligence/department-routing.ts), [suggestion rules](src/lib/intelligence/duplicate-detection.ts) and [join checks](src/lib/intelligence/civic-matching.ts).

### Model use and disclosure

**BharatGen Param 2 Embedding 1B** (`param2-embedding`) is the sole AI model. The app uses no generative model, external translation service, speech API or AI reranker. Dictation depends on the device keyboard. Geographic checks, priority rules and trend calculations run in application code or SQL.

| Call site | Purpose |
|---|---|
| [Department cache](src/lib/intelligence/department-cache.ts) | Embed the nine department descriptions once per model and dimension. |
| [Analyze](src/app/api/intelligence/analyze/route.ts) | Rank departments and find related incidents and historical resolutions. |
| [Submit](src/app/api/complaints/submit/route.ts) | Validate routing and store the complaint vector. |
| [Record](src/app/api/resolutions/record/route.ts) and [search](src/app/api/resolutions/search/route.ts) | Embed resolution actions and retrieve similar fixes. Search labels the keyword fallback. |
| [Diagnostic endpoint](src/app/api/param2/embed/route.ts) and [evaluation](evaluation/) | Check live embeddings and measure performance on labelled examples. |

## Benchmark results

| Routing method | Correct predictions | Accuracy |
|---|---:|---:|
| **Param 2 Embedding 1B** | **94 / 108** | **87.04%** |
| Keyword matching | 36 / 108 | 33.33% |

```mermaid
pie showData
    title Duplicate classification across 24 pairs
    "Correctly matched" : 12
    "Correctly kept separate" : 10
    "Incorrectly matched" : 2
```

The benchmark used **36 authored queries per language** across nine departments. Param 2 routed **58 more queries correctly** than the keyword baseline on this set.

| Measure | Recorded result |
|---|---|
| Department accuracy | English **34/36** · Hindi **30/36** · Marathi **30/36** |
| Cross-language retrieval, Recall@3 | **108/108** had a relevant match in the top three, excluding the query itself |
| Duplicate classification at 0.78 | **12** true positives · **10** true negatives · **2** false positives · **0** false negatives |
| Duplicate precision / recall / F1 | **85.71%** / **100%** / **92.31%** |

The 24-pair test measures semantic similarity alone. Two distinct pairs crossed the threshold, which illustrates why the application also checks location and time and asks for confirmation. These results cover three languages on a curated set. Performance across all 23 input languages and real municipal workloads remains unverified.

[Labelled queries](evaluation/test_queries.json) · [Raw predictions](evaluation/actual_results.json) · [Evaluation report](evaluation/evaluation_report.md)

## Tech stack

| Layer | Technologies |
|---|---|
| Web and API | Next.js 15, React 19, TypeScript, Next.js route handlers |
| Interface and forms | Tailwind CSS, Motion, Lucide React, React Hook Form, Zod |
| Semantic search | BharatGen Param 2 Embedding 1B, cosine similarity, pgvector |
| Data and identity | Supabase PostgreSQL, Auth, Google OAuth, email/password, private Storage |
| Maps and analytics | Leaflet, OpenStreetMap, Recharts |
| Quality checks | Vitest, ESLint, TypeScript |
| Deployment target | AWS EC2, Ubuntu, PM2, Nginx · [deployment guide](docs/DEPLOYMENT.md) |

## Impact & benefits

These are intended benefits for a municipal pilot. The benchmark measures model performance only.

| Audience | Expected benefit | How to measure it |
|---|---|---|
| Residents | Report an issue in familiar words and follow the repair | Completion rate and time to first update by language |
| Officers | Spend less time reviewing repeated reports | Duplicate review time and incorrect links |
| Department leads | Coordinate shared work and identify recurring faults | Handoff time and repeat incidents per locality |
| Communities | Challenge premature closures | Dispute rate and time to verified resolution |

## Run locally

Use Node.js 22, npm, a Supabase project with pgvector and valid BharatGen credentials for live inference.

```bash
git clone https://github.com/VedantDevTech/ResolveX.git
cd ResolveX
npm install
cp .env.example .env.local
```

1. Fill in [the environment template](.env.example) in your local copy. Set `NEXT_PUBLIC_APP_URL` to `http://localhost:3000`, add the Supabase URL and publishable key, and set `PARAM2_API_URL`, `PARAM2_API_KEY` and `PARAM2_MODEL=param2-embedding`. Keep secret keys server-side and out of Git.
2. In a fresh Supabase project, apply the [SQL migrations](supabase/migrations/) in order from **0001 through 0007**. Migration 0006 adds officer permissions and cross-department links. [Migration 0007](supabase/migrations/0007_phase9_consolidation_and_demo.sql) adds demo flags and consolidates status notifications by citizen.
3. Configure email authentication and, if using Google login, allow the local `/auth/callback` redirect in Supabase.
4. Run `npm run dev` and open [localhost:3000](http://localhost:3000).

### Walkthrough for reviewers

| Open locally | What to look for |
|---|---|
| [Guided demo](http://localhost:3000/demo) | Follow the eight-stage example without signing in or calling the live model. |
| [Evaluation](http://localhost:3000/evaluation) | Inspect recorded predictions and compare routing methods. |
| [Citizen report](http://localhost:3000/report) | Sign in, complete onboarding and try the Powai example with live credentials. |
| [Government login](http://localhost:3000/authority/login) | Use a provisioned officer or admin account to review incidents and record outcomes. |

<details>
<summary><strong>Permissions, privacy and verification</strong></summary>

Provision privileged users through a trusted Supabase administrator. Set the server-controlled `app_metadata.role` to `department_officer` with the assigned department UUID in `app_metadata.department_id`, or use `admin` for cross-department administration. Keep the profile role consistent and refresh the session after changes. See [migration 0006](supabase/migrations/0006_government_rbac_and_cross_connections.sql).

Row-level security scopes database access. Public incident views use locality information while exact coordinates and citizen profiles stay private. Photo evidence uses private storage and signed URLs. Complaint text is sent to the embedding provider for live analysis. Use fictional reports for demonstrations.

```bash
npm run lint
npm run typecheck
npm test
npm run build
```

With the app running, check [/api/health](http://localhost:3000/api/health). Separately verify that a citizen can submit a complaint, an assigned officer can resolve it, an unrelated officer cannot access private evidence and the citizen can dispute the result.

</details>

## Future scope

- **Language coverage** — Build native-speaker test sets for the remaining languages, including transliteration, local slang and mixed-language reports.
- **Municipal pilot** — Compare routing errors, officer workload and resolution times against an existing complaint desk.
- **Better duplicate decisions** — Evaluate dense urban areas and rural localities separately, then tune distance and time limits by issue type.
- **Low-connectivity access** — Let residents save a report offline and retry evidence uploads when connectivity returns.

---

**Team TechSpark** · BharatGen Embeddathon 2026 · Techfest, IIT Bombay · [Return to the solution](#proposed-solution)
