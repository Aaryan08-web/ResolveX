-- Executable PostgreSQL RLS Verification Script for ResolveX
-- Run in Supabase SQL Editor or via psql against a test database after 0001_initial_schema.sql.

BEGIN;

-- 1. Verify RLS is enabled on all 13 tables
DO $$
DECLARE
  tbl text;
  rls_enabled boolean;
  expected_tables text[] := ARRAY[
    'profiles', 'departments', 'incidents', 'complaints',
    'complaint_embeddings', 'incident_members', 'community_confirmations',
    'resolutions', 'resolution_embeddings', 'resolution_verifications',
    'status_history', 'notifications', 'audit_logs'
  ];
BEGIN
  FOREACH tbl IN ARRAY expected_tables LOOP
    SELECT relrowsecurity INTO rls_enabled
    FROM pg_class c
    JOIN pg_namespace n ON n.oid = c.relnamespace
    WHERE n.nspname = 'public' AND c.relname = tbl;

    IF NOT COALESCE(rls_enabled, false) THEN
      RAISE EXCEPTION 'RLS is NOT enabled on public.%', tbl;
    END IF;
  END LOOP;
END $$;

-- 2. Verify citizen role cannot update role or department_id on public.profiles
DO $$
DECLARE
  can_update_role boolean;
  can_update_dept boolean;
BEGIN
  SELECT has_column_privilege('authenticated', 'public.profiles', 'role', 'UPDATE') INTO can_update_role;
  SELECT has_column_privilege('authenticated', 'public.profiles', 'department_id', 'UPDATE') INTO can_update_dept;

  IF can_update_role THEN
    RAISE EXCEPTION 'authenticated role must NOT have UPDATE privilege on profiles.role';
  END IF;
  IF can_update_dept THEN
    RAISE EXCEPTION 'authenticated role must NOT have UPDATE privilege on profiles.department_id';
  END IF;
END $$;

-- 3. Verify status_history direct SELECT is restricted to authorities
DO $$
DECLARE
  citizen_policy_exists boolean;
BEGIN
  SELECT EXISTS (
    SELECT 1 FROM pg_policies
    WHERE schemaname = 'public'
      AND tablename = 'status_history'
      AND policyname = 'Authenticated users read status history'
  ) INTO citizen_policy_exists;

  IF citizen_policy_exists THEN
    RAISE EXCEPTION 'Permissive citizen SELECT policy still exists on status_history';
  END IF;
END $$;

ROLLBACK;
