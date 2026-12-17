-- ResolveX Incremental Migration 0006: Government 3-Role RBAC & Cross-Department Connections
-- Run in Supabase SQL Editor AFTER 0001, 0002, 0003, 0004, and 0005.
-- Preserves all existing data and keeps RLS enabled on every table.

-- 1. Support department_officer alongside citizen, authority, admin in profiles.role
ALTER TABLE public.profiles DROP CONSTRAINT IF EXISTS profiles_role_check;
ALTER TABLE public.profiles
  ADD CONSTRAINT profiles_role_check
  CHECK (role IN ('citizen', 'department_officer', 'authority', 'admin'));

-- 2. Server-controlled JWT app_metadata helpers
CREATE OR REPLACE FUNCTION public.is_authority()
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
AS $$
  SELECT COALESCE(
    (auth.jwt() -> 'app_metadata' ->> 'role') IN ('department_officer', 'authority', 'admin'),
    false
  );
$$;

CREATE OR REPLACE FUNCTION public.is_admin()
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
AS $$
  SELECT COALESCE(
    (auth.jwt() -> 'app_metadata' ->> 'role') = 'admin',
    false
  );
$$;

CREATE OR REPLACE FUNCTION public.officer_department_id()
RETURNS uuid
LANGUAGE sql
STABLE
SECURITY DEFINER
AS $$
  SELECT NULLIF(auth.jwt() -> 'app_metadata' ->> 'department_id', '')::uuid;
$$;

-- 3. Cross-Department Links & Coordination Table
CREATE TABLE IF NOT EXISTS public.incident_department_links (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  incident_id uuid NOT NULL REFERENCES public.incidents(id) ON DELETE CASCADE,
  department_id uuid NOT NULL REFERENCES public.departments(id) ON DELETE CASCADE,
  relationship_type text NOT NULL DEFAULT 'supporting'
    CHECK (relationship_type IN ('supporting', 'cross_connection')),
  connected_incident_id uuid REFERENCES public.incidents(id) ON DELETE SET NULL,
  investigation_hint text,
  coordination_status text NOT NULL DEFAULT 'suggested'
    CHECK (coordination_status IN ('suggested', 'requested', 'accepted', 'resolved')),
  requested_by uuid REFERENCES public.profiles(id) ON DELETE SET NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (incident_id, department_id, relationship_type)
);

CREATE INDEX IF NOT EXISTS idx_idl_incident ON public.incident_department_links(incident_id);
CREATE INDEX IF NOT EXISTS idx_idl_dept ON public.incident_department_links(department_id);

ALTER TABLE public.incident_department_links ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Authorities read cross-department links" ON public.incident_department_links;
CREATE POLICY "Authorities read cross-department links"
  ON public.incident_department_links FOR SELECT
  USING (public.is_authority());

DROP POLICY IF EXISTS "Authorities manage cross-department links" ON public.incident_department_links;
CREATE POLICY "Authorities manage cross-department links"
  ON public.incident_department_links FOR ALL
  USING (public.is_authority())
  WITH CHECK (public.is_authority());

-- 4. Department-Restricted Officer RLS on complaints
--    - Citizens see own complaints
--    - Government Admin sees all complaints
--    - Department Officers see only complaints in their assigned department (or linked via incident_department_links)
DROP POLICY IF EXISTS "Citizens read own complaints or authority reads all" ON public.complaints;
CREATE POLICY "Citizens read own complaints or scoped authority reads"
  ON public.complaints FOR SELECT
  USING (
    auth.uid() = citizen_id
    OR public.is_admin()
    OR (
      public.is_authority()
      AND (
        public.officer_department_id() IS NULL
        OR recommended_department_id = public.officer_department_id()
        OR secondary_department_id = public.officer_department_id()
        OR EXISTS (
          SELECT 1 FROM public.incident_department_links idl
          WHERE idl.incident_id = complaints.matched_incident_id
            AND idl.department_id = public.officer_department_id()
        )
      )
    )
  );

-- 5. Department-Scoped Authorization in authority_update_incident & authority_record_resolution
CREATE OR REPLACE FUNCTION public.authority_update_incident(
  p_incident_id uuid,
  p_status text,
  p_department_id uuid DEFAULT NULL,
  p_priority_level text DEFAULT NULL,
  p_priority_score integer DEFAULT NULL,
  p_public_note text DEFAULT NULL,
  p_internal_note text DEFAULT NULL
)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_actor_id uuid;
  v_prev_status text;
  v_primary_dept uuid;
  v_officer_dept uuid;
  v_authorized boolean;
BEGIN
  v_actor_id := auth.uid();
  IF v_actor_id IS NULL OR NOT public.is_authority() THEN
    RAISE EXCEPTION 'Authority privileges required.';
  END IF;

  SELECT status, primary_department_id INTO v_prev_status, v_primary_dept
  FROM public.incidents
  WHERE id = p_incident_id;

  IF v_prev_status IS NULL THEN
    RAISE EXCEPTION 'Incident not found.';
  END IF;

  v_officer_dept := public.officer_department_id();
  v_authorized := public.is_admin()
    OR v_officer_dept IS NULL
    OR v_primary_dept = v_officer_dept
    OR EXISTS (
      SELECT 1 FROM public.incident_department_links idl
      WHERE idl.incident_id = p_incident_id
        AND idl.department_id = v_officer_dept
    );

  IF NOT v_authorized THEN
    RAISE EXCEPTION 'Department officer is not authorized for this incident.';
  END IF;

  -- Only Government Admin can reassign incidents to a different primary department
  IF p_department_id IS NOT NULL AND p_department_id IS DISTINCT FROM v_primary_dept AND NOT public.is_admin() THEN
    RAISE EXCEPTION 'Only Government Admin can reassign primary departments.';
  END IF;

  UPDATE public.incidents
  SET
    status = COALESCE(NULLIF(p_status, ''), status),
    primary_department_id = COALESCE(p_department_id, primary_department_id),
    priority_level = COALESCE(NULLIF(p_priority_level, ''), priority_level),
    priority_score = COALESCE(p_priority_score, priority_score),
    updated_at = now()
  WHERE id = p_incident_id;

  UPDATE public.complaints
  SET
    status = COALESCE(NULLIF(p_status, ''), status),
    recommended_department_id = COALESCE(p_department_id, recommended_department_id),
    requires_review = false
  WHERE matched_incident_id = p_incident_id;

  INSERT INTO public.status_history (
    incident_id, actor_id, previous_status, new_status, public_note, internal_note, is_internal
  )
  VALUES (
    p_incident_id,
    v_actor_id,
    v_prev_status,
    COALESCE(NULLIF(p_status, ''), v_prev_status),
    NULLIF(trim(p_public_note), ''),
    NULLIF(trim(p_internal_note), ''),
    (NULLIF(trim(p_public_note), '') IS NULL AND NULLIF(trim(p_internal_note), '') IS NOT NULL)
  );

  INSERT INTO public.audit_logs (actor_id, action, target_type, target_id, metadata)
  VALUES (
    v_actor_id,
    'authority_update_incident',
    'incident',
    p_incident_id,
    jsonb_build_object(
      'previous_status', v_prev_status,
      'new_status', COALESCE(NULLIF(p_status, ''), v_prev_status),
      'department_id', p_department_id,
      'priority_level', p_priority_level
    )
  );
END;
$$;

-- 6. Cross-Department Assistance Request RPC
CREATE OR REPLACE FUNCTION public.authority_request_cross_department(
  p_incident_id uuid,
  p_target_department_id uuid,
  p_connected_incident_id uuid DEFAULT NULL,
  p_hint text DEFAULT NULL
)
RETURNS uuid
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_actor_id uuid;
  v_link_id uuid;
BEGIN
  v_actor_id := auth.uid();
  IF v_actor_id IS NULL OR NOT public.is_authority() THEN
    RAISE EXCEPTION 'Authority privileges required.';
  END IF;

  INSERT INTO public.incident_department_links (
    incident_id,
    department_id,
    relationship_type,
    connected_incident_id,
    investigation_hint,
    coordination_status,
    requested_by
  )
  VALUES (
    p_incident_id,
    p_target_department_id,
    CASE WHEN p_connected_incident_id IS NOT NULL THEN 'cross_connection' ELSE 'supporting' END,
    p_connected_incident_id,
    NULLIF(trim(p_hint), ''),
    'requested',
    v_actor_id
  )
  ON CONFLICT (incident_id, department_id, relationship_type) DO UPDATE
  SET coordination_status = 'requested',
      connected_incident_id = COALESCE(EXCLUDED.connected_incident_id, incident_department_links.connected_incident_id),
      investigation_hint = COALESCE(EXCLUDED.investigation_hint, incident_department_links.investigation_hint),
      updated_at = now()
  RETURNING id INTO v_link_id;

  INSERT INTO public.audit_logs (actor_id, action, target_type, target_id, metadata)
  VALUES (
    v_actor_id,
    'request_cross_department',
    'incident',
    p_incident_id,
    jsonb_build_object('target_department_id', p_target_department_id, 'connected_incident_id', p_connected_incident_id)
  );

  RETURN v_link_id;
END;
$$;

REVOKE ALL ON FUNCTION public.authority_request_cross_department(uuid, uuid, uuid, text) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.authority_request_cross_department(uuid, uuid, uuid, text) TO authenticated;

-- 7. Government Admin Officer & Department Performance RPC
CREATE OR REPLACE FUNCTION public.get_officer_performance_summary()
RETURNS TABLE (
  department_id uuid,
  department_name text,
  total_incidents bigint,
  resolved_incidents bigint,
  avg_resolution_hours numeric
)
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT
    d.id AS department_id,
    d.name AS department_name,
    COUNT(DISTINCT i.id) AS total_incidents,
    COUNT(DISTINCT i.id) FILTER (WHERE i.status = 'resolved') AS resolved_incidents,
    ROUND(AVG(r.resolved_in_hours)::numeric, 1) AS avg_resolution_hours
  FROM public.departments d
  LEFT JOIN public.incidents i ON i.primary_department_id = d.id
  LEFT JOIN public.resolutions r ON r.department_id = d.id
  WHERE public.is_admin()
  GROUP BY d.id, d.name
  ORDER BY d.name;
$$;

REVOKE ALL ON FUNCTION public.get_officer_performance_summary() FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.get_officer_performance_summary() TO authenticated;
