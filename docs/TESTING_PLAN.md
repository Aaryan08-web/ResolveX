# Testing Plan

1. **Unit Tests (`npm test`):** Vitest suite covering Param 2 cosine similarity, L2 normalization, ranking, configuration error boundary, duplicate suggestion rules, and transparent priority scoring.
2. **Static Analysis:** `npm run lint` and `npm run typecheck` (`tsc --noEmit`).
3. **Production Build:** `npm run build`.
4. **Browser & Responsive Verification:** Inspect `/`, `/demo`, `/login`, `/dashboard`, `/authority/dashboard` across `375x812`, `390x844`, `768x1024`, `1366x768`, `1440x900`, and `1920x1080`, verifying Light/Dark theme persistence, `en`/`hi`/`mr` switching, interactive demo scenario selection, and auth form validation.
