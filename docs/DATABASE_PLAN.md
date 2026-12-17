# Database Architecture Plan (Phase 2+)

Target: **Supabase PostgreSQL + pgvector**.

## Planned Tables

1. `profiles` — User metadata, preferred language (`en`/`hi`/`mr`), role (`citizen` | `authority` | `admin`), department assignment (for authority).
2. `departments` — Canonical 9 civic departments with descriptions and routing examples.
3. `complaints` — Original complaint text, language, locality, approximate coordinates, landmark, optional category, status, citizen_id.
4. `complaint_embeddings` — `complaint_id`, `dimension` (2048/1024/512/256), `embedding` (`vector`), `model_version`, `created_at`.
5. `incidents` — Shared incident group, title, status, primary_department_id, unique_citizen_count, report_count.
6. `incident_members` — Junction table linking `complaint_id` to `incident_id` with confirmation status (preserving original complaints).
7. `incident_departments` — Primary & secondary department assignments.
8. `complaint_attachments` — Private/restricted photo storage references.
9. `status_history` — Auditable log of every status transition and human override.
10. `resolutions` — Verified historical resolution actions, duration, locality, department_id.
11. `resolution_embeddings` — Param 2 vectors for historical resolutions.
12. `resolution_verifications` — Citizen confirm/dispute records with evidence.
13. `community_confirmations` — Unique `(incident_id, citizen_id)` constraint to prevent duplicate confirmations.
14. `notifications` — User-scoped notifications.
15. `infrastructure_assets` — Roads, streetlights, pipelines, drains, bus stops, sanitation assets.
16. `audit_logs` — Administrative and priority override audit trail.
17. `evaluation_cases` — Stored authentic Param 2 benchmark & replay cases.

## Row-Level Security (RLS) & Privacy
- Citizens can read/insert only their own private profile and private contact fields.
- Public incident views expose locality-level aggregates, never exact residential coordinates or citizen emails/phones.
- Authority role assignment is restricted to server-side administrative provisioning; citizens cannot self-assign `authority` role.
