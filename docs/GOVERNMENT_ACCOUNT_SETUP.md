# Government Admin & Department Officer Account Provisioning

ResolveX enforces strict server-controlled Role-Based Access Control (RBAC) using Supabase Auth `app_metadata` and PostgreSQL Row Level Security (RLS) (`supabase/migrations/0006_government_rbac_and_cross_connections.sql`).

> **Security Rule:** Citizens **cannot** assign themselves `department_officer`, `authority`, or `admin` roles. Never hardcode passwords or service role keys in source code, git commits, or GitHub issues.

## 1. Prerequisites

1. Apply migrations `0001` through `0006` in your Supabase SQL Editor.
2. Obtain your **Supabase Project URL** (`NEXT_PUBLIC_SUPABASE_URL`) and **Service Role Key** (`SUPABASE_SERVICE_ROLE_KEY`, used only in a private admin terminal session — never exposed to `NEXT_PUBLIC_*` or committed).
3. Query your department UUIDs in Supabase SQL Editor:

```sql
SELECT id, name FROM public.departments ORDER BY name;
```

## 2. Provisioning the Government Administrator (`admin`)

A Government Administrator has city-wide oversight across all departments, incident escalations, cross-department coordination, and officer performance metrics (`get_officer_performance_summary`).

Run this one-time server-side script locally (or in Supabase Dashboard → Authentication → Users → Create User, then set `app_metadata` via SQL/Admin API):

```bash
# Replace placeholders in your local shell only (never commit)
curl -X POST "$NEXT_PUBLIC_SUPABASE_URL/auth/v1/admin/users" \
  -H "apikey: $SUPABASE_SERVICE_ROLE_KEY" \
  -H "Authorization: Bearer $SUPABASE_SERVICE_ROLE_KEY" \
  -H "Content-Type: application/json" \
  -d '{
    "email": "gov-admin@example.org",
    "password": "<STRONG_TEMPORARY_PASSWORD>",
    "email_confirm": true,
    "app_metadata": {
      "role": "admin"
    },
    "user_metadata": {
      "full_name": "Municipal Commissioner Office"
    }
  }'
```

Then sync the corresponding row in `public.profiles` in Supabase SQL Editor:

```sql
UPDATE public.profiles
SET role = 'admin',
    onboarding_completed = true
WHERE email = 'gov-admin@example.org';
```

## 3. Provisioning a Department Officer (`department_officer`)

A Department Officer is restricted via RLS (`public.officer_department_id()`) to complaints and incidents assigned to their `department_id` or explicitly linked via `public.incident_department_links`. Only an `admin` can reassign `primary_department_id`.

```bash
curl -X POST "$NEXT_PUBLIC_SUPABASE_URL/auth/v1/admin/users" \
  -H "apikey: $SUPABASE_SERVICE_ROLE_KEY" \
  -H "Authorization: Bearer $SUPABASE_SERVICE_ROLE_KEY" \
  -H "Content-Type: application/json" \
  -d '{
    "email": "water-officer@example.org",
    "password": "<STRONG_TEMPORARY_PASSWORD>",
    "email_confirm": true,
    "app_metadata": {
      "role": "department_officer",
      "department_id": "<WATER_SUPPLY_DEPARTMENT_UUID>"
    },
    "user_metadata": {
      "full_name": "Water Supply Department Officer"
    }
  }'
```

Sync `public.profiles`:

```sql
UPDATE public.profiles
SET role = 'department_officer',
    department_id = '<WATER_SUPPLY_DEPARTMENT_UUID>',
    onboarding_completed = true
WHERE email = 'water-officer@example.org';
```

## 4. Signing In

1. Navigate to `/authority/login`.
2. Sign in with the provisioned email and password.
3. The portal automatically reads `app_metadata.role` and `app_metadata.department_id` from the signed JWT and renders either the **Government Admin** city-wide view or the **Department Officer** scoped view.
