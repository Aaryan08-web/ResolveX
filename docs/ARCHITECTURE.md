# ResolveX Architecture

## High-Level Stack
- **Frontend:** Next.js 15 App Router, TypeScript (strict), Tailwind CSS v4, Lucide React, Motion for React, React Hook Form + Zod.
- **Backend (Phase 2+):** Next.js Route Handlers, Server Actions, server-side Param 2 client, Supabase PostgreSQL + pgvector + Auth.
- **Maps & Charts (Phase 7):** Leaflet + OpenStreetMap (with attribution), Recharts.

## Directory Boundaries
- `src/lib/ai/param2/`: Strictly server-only embedding client, configuration validator, and pure cosine similarity utilities.
- `src/lib/intelligence/`: Deterministic civic intelligence modules (department routing, multi-signal duplicate detection, transparent priority scoring, trend analysis).
- `src/messages/`: Static, human-authored JSON dictionaries for `en`, `hi`, and `mr`.
- `src/data/demo/`: Explicitly labelled illustrative demonstration scenarios for Phase 1.
- `src/components/brand/`: Original SVG icon, wordmark, and logo components.
