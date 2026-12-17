# Evaluation & Benchmarking (`EVALUATION.md`)

## Live 108-Query Param 2 Embedding 1B Benchmark (`param2-embedding`, 2048d)

Measured against the official BharatGen Embeddings API (`HTTP 200`):
- **Department Classification Accuracy:** **87.04% (`94/108`)** vs. **33.33%** keyword baseline (English `94.44%`, Hindi `83.33%`, Marathi `83.33%`)
- **Cross-Language Retrieval Recall@3:** **100.0% (`108/108`)**
- **Duplicate Detection (24 pairs, threshold `0.78`):** Precision `0.8571`, Recall `1.0000`, F1 `0.9231`
- **Average Batch Latency:** `1427 ms` (27 queries/batch)

Full queries, expected labels, keyword baseline, and machine-readable results are stored in `evaluation/`.
