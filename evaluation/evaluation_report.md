# ResolveX Evaluation Report

## Live BharatGen Param 2 Embedding 1B Verification

- **Model:** `param2-embedding`
- **Embedding Dimension:** `2048` (also verified `dimensions: 512` and `2048` parameter support)
- **Batch Input Support:** Verified (`input: string[]` supported)
- **HTTP Status:** `200 OK`
- **Measured Latencies:**
  - Single-string cold probe: `2165 ms`; warm single-string: `809–987 ms`
  - 2-item batch probe: `596 ms`
  - 6-complaint batch: `1531 ms`
  - 9-department profile batch: `814 ms`

### Cross-Language Semantic Similarity (Powai Water Supply Interruption)

| Complaint Pair | Cosine Similarity |
|---|---|
| English ↔ Hindi | `0.9175` |
| English ↔ Marathi | `0.9206` |
| Hindi ↔ Marathi | `0.9903` |

### Unrelated Complaint Comparison

| Complaint Pair | Cosine Similarity |
|---|---|
| English Water ↔ Garbage | `0.5812` |
| English Water ↔ Streetlight | `0.5796` |
| English Water ↔ Potholes | `0.5259` |

### Department Routing Results (6/6 Correct Primary Department)

| Complaint | Language | Primary Department | Similarity | Secondary Department | Margin |
|---|---|---|---|---|---|
| `No water supply in Powai for three days.` | English | Water Supply | `0.6903` | Public Health and Hygiene | `0.1216` |
| `पवई में तीन दिनों से पानी नहीं आ रहा है।` | Hindi | Water Supply | `0.6689` | Drainage and Sewage | `0.0802` |
| `पवईमध्ये तीन दिवसांपासून पाणी येत नाही.` | Marathi | Water Supply | `0.6619` | Drainage and Sewage | `0.0806` |
| `Garbage has not been collected.` | English | Sanitation and Waste Management | `0.7735` | Drainage and Sewage | `0.1437` |
| `Streetlight is not working.` | English | Electricity and Streetlights | `0.7821` | Public Transport | `0.1118` |
| `Large potholes on the road.` | English | Roads and Infrastructure | `0.7895` | Drainage and Sewage | `0.1052` |
