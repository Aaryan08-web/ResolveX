# ResolveX — Master Product Specification

- **Product Name:** ResolveX — Multilingual Civic Intelligence & Accountability Platform
- **Tagline:** From Complaints to Change.
- **Supporting Line:** Every Voice Connected. Every Issue Understood.
- **Team:** Team TechSpark
- **Competition:** BharatGen Embeddathon 2026, Techfest IIT Bombay (PS 3 — Complaint Routing)
- **Repository:** https://github.com/VedantDevTech/ResolveX

## Core Mission

Enable citizens across India to report public infrastructure issues in their preferred language (full UI in English, Hindi, and Marathi; illustrative demo across all 22 scheduled Indian languages + English), automatically recommend responsible departments, discover related complaints across languages, group collective incidents, retrieve verified historical resolutions, and support transparent resolution verification.

## Mandatory Guardrails

1. **Single AI Model:** BharatGen Param 2 Embedding 1B is the sole AI model permitted. No generative AI, external translation, rerankers, or speech APIs.
2. **No Fake Outputs:** Never fabricate embeddings, similarity percentages, complaint records, or evaluation scores.
3. **Human-in-the-Loop:** Never auto-merge complaints or accuse authorities based solely on embedding similarity.
4. **Independent Identity:** Do not imply government endorsement or use official government/competition logos as product branding.
5. **Dual Mode Strategy:** Live Mode (actual Param 2 API) and Demonstration Mode (replaying verified precomputed cases after event API expiry at 6 PM IST on 17 December 2026).
