# ResolveX Evaluation Report (108-Query Live Benchmark)

## Live BharatGen Param 2 Embedding 1B Verification

- **Model:** `param2-embedding` (`2048` dimensions)
- **Dataset:** `evaluation/test_queries.json` (`108` queries: `36` English, `36` Hindi, `36` Marathi across 9 departments and 6 difficult categories)
- **HTTP Status:** `200 OK`
- **Average Batch Latency (27 queries/batch):** `1427 ms`
- **Department Profiles Batch Latency (9 departments):** `2368 ms`

### 1. Department Classification Accuracy (Param 2 vs. Keyword Baseline)

| Method | Overall Accuracy | English | Hindi | Marathi |
|---|---|---|---|---|
| **Param 2 Embedding 1B (`2048d`)** | **87.04% (94/108)** | **94.44%** | **83.33%** | **83.33%** |
| Conventional Keyword Baseline | 33.33% (36/108) | — | — | — |

### 2. Cross-Language Retrieval

- **Recall@3 across languages:** **100.0% (`108 / 108`)**

### 3. Duplicate Detection (24 Labelled Pairs, Threshold `0.78`)

- **Precision:** `0.8571` (`TP = 12`, `FP = 2`)
- **Recall:** `1.0000` (`FN = 0`)
- **F1 Score:** `0.9231` (`TN = 10`)

### 4. Methodology, Threshold Alignment & Limitations

- **Full Per-Query & Per-Pair Traceability:** All 108 individual predictions (`individualPredictions`) and all 24 labelled duplicate pair outcomes (`duplicatePairResults`) are recorded in `evaluation/actual_results.json`.
- **Threshold Alignment:** In production (`POST /api/intelligence/analyze`), `match_candidate_incidents` applies a `0.72` pgvector candidate pre-filter, followed by `shouldSuggestDuplicate()` enforcing the `0.78` semantic threshold alongside location (`distanceMeters <= 1000` or explicit `localityMatch` when coordinates are unavailable) and time window (`<= 168h`).
- **Limitations:** Queries are authored benchmark scenarios across English, Hindi, and Marathi; live municipal complaint phrasing may include code-mixed transliteration or regional slang requiring ongoing evaluation.
