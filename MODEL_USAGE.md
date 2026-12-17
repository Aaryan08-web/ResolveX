# Model Usage Documentation (`MODEL_USAGE.md`)

## Permitted AI Model

In strict compliance with **BharatGen Embeddathon 2026** rules:
- **Only AI model permitted:** **BharatGen Param 2 Embedding**
- **Model type:** Text embedding model (non-generative)
- **Reference characteristics:** 1B parameters, English + 22 scheduled Indian languages, up to 2,048 input tokens, dimensions 2048 / 1024 / 512 / 256.

## Prohibited Models & Services (Not Integrated)

JanSetu does **not** integrate Gemini, OpenAI, Claude, Groq, other embedding models, AI rerankers, AI translation APIs, Whisper, external AI classification services, AI OCR, or any generative AI model.

## Phase 1 Implementation Boundary

- Location: `src/lib/ai/param2/` (`types.ts`, `configuration.ts`, `similarity.ts`, `client.ts`, `embeddings.ts`)
- Strictly server-side: credentials (`PARAM2_API_KEY`, `PARAM2_API_URL`, `PARAM2_MODEL`) are never exposed to the browser.
- When credentials are absent or live API integration is pending (scheduled for Phase 3), `Param2ConfigurationError` is thrown. No fake embeddings are generated, and no substitute model is used.
- Phase 1 landing page and `/demo` use explicitly labelled **illustrative sample scenarios** (`src/data/demo/scenarios.ts`) without claiming live Param 2 inference.
