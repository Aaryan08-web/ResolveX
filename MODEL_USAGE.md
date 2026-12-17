# Model Usage Documentation (`MODEL_USAGE.md`)

## Permitted AI Model

In strict compliance with **BharatGen Embeddathon 2026** rules:
- **Only AI model permitted:** **BharatGen Param 2 Embedding 1B**
- **Model type:** Text embedding model (non-generative)
- **Reference characteristics:** 1B parameters, English + 22 scheduled Indian languages, up to 2,048 input tokens, dimensions 2048 / 1024 / 512 / 256.

## Prohibited Models & Services (Not Integrated)

ResolveX does **not** integrate Param 2 17B, Gemini, OpenAI, Claude, Groq, Shrutam, Patram, Sooktam, Whisper, other embedding models, AI rerankers, AI translation APIs, AI image analysis, or browser speech recognition.

## Live API Integration (Verified)

- Location: `src/lib/ai/param2/` (`types.ts`, `configuration.ts`, `similarity.ts`, `client.ts`, `embeddings.ts`)
- **Verified Request Format:** `POST` to `PARAM2_API_URL` with `Authorization: Bearer <PARAM2_API_KEY>` and JSON body `{ model: "param2-embedding", input: string | string[], dimensions?: 2048 | 1024 | 512 | 256 }`.
- **Verified Capabilities:** Default `2048` dimensions, batch `string[]` inputs, and optional `dimensions` parameter (`512`, `2048`) all verified with `HTTP 200`.
- **Department Caching:** `src/lib/intelligence/department-cache.ts` caches the 9 department vectors in server memory per `model:dimension` key.
- **Security:** `PARAM2_API_KEY` is read strictly on the server from `.env.local` and never exposed to client browsers or committed to Git.
