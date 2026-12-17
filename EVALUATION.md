# Evaluation & Benchmarking (`EVALUATION.md`)

## Live Param 2 Embedding 1B Results (`param2-embedding`, 2048d)

Verified against the official BharatGen Embeddings API (`HTTP 200`):
- **Cross-language Powai water complaints:** EN↔HI `0.9175`, EN↔MR `0.9206`, HI↔MR `0.9903`
- **Unrelated complaints vs. EN water:** Garbage `0.5812`, Streetlight `0.5796`, Potholes `0.5259`
- **Department Routing:** 6/6 tested complaints routed to the expected primary department (margins `0.0802` to `0.1437`).
- **Latencies:** `596 ms` (2-item batch), `814 ms` (9-department batch), `1531 ms` (6-complaint batch).

Full machine-readable results are stored in [evaluation/actual_results.json](evaluation/actual_results.json) and [evaluation/evaluation_report.md](evaluation/evaluation_report.md).
