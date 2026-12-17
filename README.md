# ResolveX — Multilingual Civic Intelligence & Accountability Platform

**From Complaints to Change.**  
*Every Voice Connected. Every Issue Understood.*

Built by **Team TechSpark** for **BharatGen Embeddathon 2026** at **Techfest, IIT Bombay** (Problem Statement 3 — Complaint Routing).  
Official GitHub Repository: [https://github.com/VedantDevTech/ResolveX](https://github.com/VedantDevTech/ResolveX)

> **Important Notice:** ResolveX is an independent hackathon prototype. It is not an official government application and is not affiliated with or endorsed by any government body, BharatGen, or IIT Bombay.

---

## Problem Statement & Proposed Solution

Citizens across India face fragmented civic grievance portals where complaints submitted in regional languages are difficult to route to the right department or connect with identical reports from neighbours. **ResolveX** uses **BharatGen Param 2 Embedding 1B** as its sole semantic engine—paired with deterministic geographic, temporal, and statistical rules—to route complaints, surface cross-language duplicates, group shared incidents, and retrieve verified historical resolutions.

## Phase 1 & 1.1 Status

- Next.js 15 (App Router, strict TypeScript, Tailwind CSS v4)
- Original **ResolveX** geometric pathway SVG brand identity (`public/brand/*`, `public/favicon.svg`, `src/components/brand/*`)
- Light & Dark themes with system preference default and safe `resolvex-*` localStorage migration
- Multilingual UI in **English (`en`)**, **हिन्दी (`hi`)**, and **मराठी (`mr`)**
- Mumbai civic hero demonstration (`Powai, Mumbai`) with an interactive **Explore 23 Languages** explorer covering all 22 scheduled Indian languages + English (with RTL support for Kashmiri, Sindhi, and Urdu)
- Authentication UI foundation (`/login`, `/signup`, `/forgot-password`, `/authority/login`) with Zod + React Hook Form
- Citizen & Authority dashboard shells (`/dashboard`, `/report`, `/authority/dashboard`, etc.)
- Server-only **BharatGen Param 2 Embedding 1B** boundary (`src/lib/ai/param2/`) with pure mathematical cosine similarity utilities and unit tests

## Installation & Environment Configuration

```bash
npm install
cp .env.example .env.local
npm run dev
```

Open [http://localhost:3000](http://localhost:3000). The public landing page and `/demo` work without external API keys or database credentials.

### Scripts
- `npm run dev` — Start development server
- `npm run build` — Production build
- `npm run lint` — Run ESLint
- `npm run typecheck` — Run `tsc --noEmit`
- `npm test` — Run Vitest unit tests

## AI Model Usage & Evaluation

- **Permitted Model:** BharatGen Param 2 Embedding 1B (server-side only; no generative AI, external translation, or speech APIs). See [MODEL_USAGE.md](MODEL_USAGE.md).
- **Evaluation:** Scaffolded in `evaluation/` and documented in [EVALUATION.md](EVALUATION.md). Live benchmarks will be executed in Phase 3 & Phase 8.

## Open-Source Credits

- [Next.js](https://nextjs.org/), [React](https://react.dev/), [Tailwind CSS](https://tailwindcss.com/)
- [Lucide React](https://lucide.dev/), [Motion](https://motion.dev/)
- [React Hook Form](https://react-hook-form.com/), [Zod](https://zod.dev/), [Vitest](https://vitest.dev/)

## Team & Competition Timeline

- **Team:** TechSpark
- **Submission Deadline:** 17 December 2026, 9 PM IST
- **Winners Announcement:** 22 December 2026
