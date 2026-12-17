# JanSetu — Multilingual Civic Intelligence & Accountability Platform

**Every Voice Connected. Every Problem Understood.**  
*Many Languages. One Connected Community.*

Built by **Team TechSpark** for **BharatGen Embeddathon 2026** at **Techfest, IIT Bombay** (Problem Statement 3 — Complaint Routing).

> **Important Notice:** JanSetu is an independent hackathon prototype. It is not an official government application and is not affiliated with or endorsed by any government body, BharatGen, or IIT Bombay.

---

## Phase 1 Status

Phase 1 delivers the complete project foundation:
- Next.js 15 (App Router, strict TypeScript, Tailwind CSS v4)
- Original JanSetu SVG brand identity (`public/brand/*` and `src/components/brand/*`)
- Light & Dark themes with system preference default and persistence
- Multilingual UI in **English (`en`)**, **हिन्दी (`hi`)**, and **मराठी (`mr`)**
- 13-section responsive landing page (`/`) and standalone illustrative demo (`/demo`)
- Authentication UI foundation (`/login`, `/signup`, `/forgot-password`, `/authority/login`) with Zod + React Hook Form
- Citizen & Authority dashboard shells (`/dashboard`, `/report`, `/authority/dashboard`, etc.)
- Server-only BharatGen Param 2 Embedding boundary (`src/lib/ai/param2/`) with pure mathematical cosine similarity utilities and unit tests

## Getting Started

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000). The public landing page and `/demo` work without external API keys or database credentials.

### Scripts

- `npm run dev` — Start development server
- `npm run build` — Production build
- `npm run lint` — Run ESLint
- `npm run typecheck` — Run `tsc --noEmit`
- `npm test` — Run Vitest unit tests

## Open-Source Credits

- [Next.js](https://nextjs.org/)
- [React](https://react.dev/)
- [Tailwind CSS](https://tailwindcss.com/)
- [Lucide React](https://lucide.dev/)
- [Motion](https://motion.dev/)
- [React Hook Form](https://react-hook-form.com/) & [Zod](https://zod.dev/)
- [Vitest](https://vitest.dev/)

See `docs/` for the full specification, architecture, database plan, roadmap, and Phase 1 report.
