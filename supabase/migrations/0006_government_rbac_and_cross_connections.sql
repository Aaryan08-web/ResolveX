-- ResolveX Incremental Migration 0006: Government 3-Role RBAC, Strict Department Isolation & Cross-Department Connections
-- Safe to rerun (idempotent). Run in Supabase SQL Editor AFTER 0001, 0002, 0003, 0004, and 0005.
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
SET search_path = public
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
SET search_path = public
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
SET search_path = public
AS $$
  SELECT CASE
    WHEN (auth.jwt() -> 'app_metadata' ->> 'department_id') ~* '^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$'
      THEN (auth.jwt() -> 'app_metadata' ->> 'department_id')::uuid
    ELSE NULL
  END;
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

-- Central helper: ONLY admins have unrestricted access.
-- Non-admin officers WITHOUT an assigned department_id are denied by default.
CREATE OR REPLACE FUNCTION public.can_access_incident(target_incident_id uuid)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT
    public.is_admin()
    OR (
      public.is_authority()
      AND public.officer_department_id() IS NOT NULL
      AND (
        EXISTS (
          SELECT 1
          FROM public.incidents i
          WHERE i.id = target_incident_id
            AND i.primary_department_id = public.officer_department_id()
        )
        OR EXISTS (
          SELECT 1
          FROM public.incident_department_links idl
          WHERE idl.incident_id = target_incident_id
            AND idl.department_id = public.officer_department_id()
            AND idl.coordination_status IN ('requested', 'accepted', 'resolved')
        )
      )
    );
$$;

ALTER TABLE public.incident_department_links ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Authorities read cross-department links" ON public.incident_department_links;
CREATE POLICY "Authorities read cross-department links"
  ON public.incident_department_links FOR SELECT
  USING (
    public.is_admin()
    OR (
      public.is_authority()
      AND public.officer_department_id() IS NOT NULL
      AND (
        department_id = public.officer_department_id()
        OR EXISTS (
          SELECT 1
          FROM public.incidents i
          WHERE i.id = incident_department_links.incident_id
            AND i.primary_department_id = public.officer_department_id()
        )
      )
    )
  );

-- Direct mutations on incident_department_links are restricted to Government Admin.
-- Department officers must use authority_request_cross_department() on their own incidents.
DROP POLICY IF EXISTS "Authorities manage cross-department links" ON public.incident_department_links;
DROP POLICY IF EXISTS "Admins manage cross-department links" ON public.incident_department_links;
CREATE POLICY "Admins manage cross-department links"
  ON public.incident_department_links FOR ALL
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

-- 4. Strict Department-Scoped RLS across complaints, incidents, notes, evidence, resolutions & logs
DROP POLICY IF EXISTS "Users read own profile" ON public.profiles;
CREATE POLICY "Users read own profile"
  ON public.profiles FOR SELECT
  USING (auth.uid() = id OR public.is_admin());

DROP POLICY IF EXISTS "Authorities manage incidents" ON public.incidents;
DROP POLICY IF EXISTS "Admins insert incidents" ON public.incidents;
DROP POLICY IF EXISTS "Scoped authorities update incidents" ON public.incidents;
DROP POLICY IF EXISTS "Admins delete incidents" ON public.incidents;
CREATE POLICY "Admins insert incidents"
  ON public.incidents FOR INSERT
  WITH CHECK (public.is_admin());
CREATE POLICY "Scoped authorities update incidents"
  ON public.incidents FOR UPDATE
  USING (public.can_access_incident(id))
  WITH CHECK (public.can_access_incident(id));
CREATE POLICY "Admins delete incidents"
  ON public.incidents FOR DELETE
  USING (public.is_admin());

DROP POLICY IF EXISTS "Citizens read own complaints or authority reads all" ON public.complaints;
DROP POLICY IF EXISTS "Citizens read own complaints or scoped authority reads" ON public.complaints;
CREATE POLICY "Citizens read own complaints or scoped authority reads"
  ON public.complaints FOR SELECT
  USING (
    auth.uid() = citizen_id
    OR public.is_admin()
    OR (
      public.is_authority()
      AND public.officer_department_id() IS NOT NULL
      AND (
        recommended_department_id = public.officer_department_id()
        OR secondary_department_id = public.officer_department_id()
        OR (
          matched_incident_id IS NOT NULL
          AND public.can_access_incident(matched_incident_id)
        )
      )
    )
  );

DROP POLICY IF EXISTS "Read own incident links or authority reads all" ON public.incident_members;
CREATE POLICY "Read own incident links or scoped authority reads"
  ON public.incident_members FOR SELECT
  USING (
    public.can_access_incident(incident_id)
    OR EXISTS (
      SELECT 1 FROM public.complaints c
      WHERE c.id = incident_members.complaint_id
        AND c.citizen_id = auth.uid()
    )
  );

DROP POLICY IF EXISTS "Authorities update or delete incident links" ON public.incident_members;
CREATE POLICY "Admins manage incident links"
  ON public.incident_members FOR ALL
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "Citizens read own confirmation or authority reads all" ON public.community_confirmations;
CREATE POLICY "Citizens read own confirmation or scoped authority reads"
  ON public.community_confirmations FOR SELECT
  USING (auth.uid() = citizen_id OR public.can_access_incident(incident_id));

DROP POLICY IF EXISTS "Authorities read status history" ON public.status_history;
CREATE POLICY "Scoped authorities read status history"
  ON public.status_history FOR SELECT
  USING (public.can_access_incident(incident_id));

DROP POLICY IF EXISTS "Authorities insert status history" ON public.status_history;
CREATE POLICY "Scoped authorities insert status history"
  ON public.status_history FOR INSERT
  WITH CHECK (public.can_access_incident(incident_id));

DROP POLICY IF EXISTS "Authorities manage resolutions" ON public.resolutions;
CREATE POLICY "Scoped authorities manage resolutions"
  ON public.resolutions FOR ALL
  USING (public.can_access_incident(incident_id))
  WITH CHECK (public.can_access_incident(incident_id));

DROP POLICY IF EXISTS "Citizens read own verifications or authority reads all" ON public.resolution_verifications;
CREATE POLICY "Citizens read own verifications or scoped authority reads"
  ON public.resolution_verifications FOR SELECT
  USING (auth.uid() = citizen_id OR public.can_access_incident(incident_id));

DROP POLICY IF EXISTS "Authorities read audit logs" ON public.audit_logs;
CREATE POLICY "Admins read audit logs"
  ON public.audit_logs FOR SELECT
  USING (public.is_admin());

DROP POLICY IF EXISTS "Authorities read complaint embeddings" ON public.complaint_embeddings;
CREATE POLICY "Scoped authorities read complaint embeddings"
  ON public.complaint_embeddings FOR SELECT
  USING (
    public.is_admin()
    OR (
      public.is_authority()
      AND public.officer_department_id() IS NOT NULL
      AND EXISTS (
        SELECT 1 FROM public.complaints c
        WHERE c.id = complaint_embeddings.complaint_id
          AND (
            c.recommended_department_id = public.officer_department_id()
            OR c.secondary_department_id = public.officer_department_id()
            OR (c.matched_incident_id IS NOT NULL AND public.can_access_incident(c.matched_incident_id))
          )
      )
    )
  );

DROP POLICY IF EXISTS "Citizens read own attachments or authority reads all" ON public.complaint_attachments;
CREATE POLICY "Citizens read own attachments or scoped authority reads"
  ON public.complaint_attachments FOR SELECT
  USING (
    auth.uid() = citizen_id
    OR public.is_admin()
    OR (
      public.is_authority()
      AND public.officer_department_id() IS NOT NULL
      AND EXISTS (
        SELECT 1 FROM public.complaints c
        WHERE c.id = complaint_attachments.complaint_id
          AND (
            c.recommended_department_id = public.officer_department_id()
            OR c.secondary_department_id = public.officer_department_id()
            OR (c.matched_incident_id IS NOT NULL AND public.can_access_incident(c.matched_incident_id))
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
BEGIN
  v_actor_id := auth.uid();
  IF v_actor_id IS NULL OR NOT public.can_access_incident(p_incident_id) THEN
    RAISE EXCEPTION 'Department officer is not authorized for this incident.';
  END IF;

  SELECT status, primary_department_id INTO v_prev_status, v_primary_dept
  FROM public.incidents
  WHERE id = p_incident_id;

  IF v_prev_status IS NULL THEN
    RAISE EXCEPTION 'Incident not found.';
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

CREATE OR REPLACE FUNCTION public.authority_record_resolution(
  p_incident_id uuid,
  p_department_id uuid,
  p_action_taken text,
  p_resolved_in_hours integer DEFAULT NULL
)
RETURNS uuid
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_actor_id uuid;
  v_locality text;
  v_prev_status text;
  v_primary_dept uuid;
  v_effective_dept uuid;
  v_resolution_id uuid;
BEGIN
  v_actor_id := auth.uid();
  IF v_actor_id IS NULL OR NOT public.can_access_incident(p_incident_id) THEN
    RAISE EXCEPTION 'Department officer is not authorized to record resolution for this incident.';
  END IF;

  SELECT locality, status, primary_department_id
  INTO v_locality, v_prev_status, v_primary_dept
  FROM public.incidents
  WHERE id = p_incident_id;

  IF v_locality IS NULL THEN
    RAISE EXCEPTION 'Incident not found.';
  END IF;

  IF public.is_admin() THEN
    v_effective_dept := COALESCE(p_department_id, v_primary_dept);
  ELSE
    v_effective_dept := public.officer_department_id();
    IF p_department_id IS NOT NULL AND p_department_id IS DISTINCT FROM v_effective_dept THEN
      RAISE EXCEPTION 'Officers may only record resolutions under their assigned department.';
    END IF;
  END IF;

  INSERT INTO public.resolutions (
    incident_id,
    department_id,
    locality,
    action_taken,
    resolved_in_hours,
    verified_by_citizens
  )
  VALUES (
    p_incident_id,
    v_effective_dept,
    v_locality,
    trim(p_action_taken),
    p_resolved_in_hours,
    false
  )
  RETURNING id INTO v_resolution_id;

  UPDATE public.incidents
  SET status = 'resolved', updated_at = now()
  WHERE id = p_incident_id;

  UPDATE public.complaints
  SET status = 'resolved'
  WHERE matched_incident_id = p_incident_id;

  INSERT INTO public.status_history (
    incident_id,
    actor_id,
    previous_status,
    new_status,
    public_note,
    is_internal
  )
  VALUES (
    p_incident_id,
    v_actor_id,
    v_prev_status,
    'resolved',
    'Resolution recorded by authority and opened for citizen verification.',
    false
  );

  INSERT INTO public.notifications (user_id, title, body)
  SELECT DISTINCT
    c.citizen_id,
    'Resolution Recorded (' || COALESCE(c.tracking_id, 'Incident') || ')',
    'An authority has marked your reported issue in ' || v_locality || ' as resolved. Please verify the outcome.'
  FROM public.complaints c
  WHERE c.matched_incident_id = p_incident_id;

  INSERT INTO public.audit_logs (actor_id, action, target_type, target_id, metadata)
  VALUES (
    v_actor_id,
    'authority_record_resolution',
    'resolution',
    v_resolution_id,
    jsonb_build_object('incident_id', p_incident_id, 'department_id', v_effective_dept)
  );

  RETURN v_resolution_id;
END;
$$;

-- 6. Cross-Department Assistance Request RPC (prevents officers from granting themselves access)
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
  v_primary_dept uuid;
  v_officer_dept uuid;
  v_link_id uuid;
BEGIN
  v_actor_id := auth.uid();
  IF v_actor_id IS NULL OR NOT public.is_authority() THEN
    RAISE EXCEPTION 'Authority privileges required.';
  END IF;

  SELECT primary_department_id INTO v_primary_dept
  FROM public.incidents
  WHERE id = p_incident_id;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'Incident not found.';
  END IF;

  v_officer_dept := public.officer_department_id();
  IF NOT public.is_admin() THEN
    IF v_officer_dept IS NULL OR v_primary_dept IS DISTINCT FROM v_officer_dept THEN
      RAISE EXCEPTION 'Only the primary department officer or an admin can request cross-department assistance.';
    END IF;
    IF p_target_department_id = v_officer_dept THEN
      RAISE EXCEPTION 'Officers cannot target their own department to self-assign access.';
    END IF;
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

-- 7. Harden submit_citizen_complaint: enforce 7-day duplicate window & proximity on join
CREATE OR REPLACE FUNCTION public.submit_citizen_complaint(
  p_title text,
  p_description text,
  p_language_code text,
  p_locality text,
  p_city text,
  p_state text,
  p_ward text,
  p_landmark text,
  p_optional_category text,
  p_is_emergency boolean,
  p_private_lat double precision,
  p_private_lng double precision,
  p_recommended_department_id uuid,
  p_secondary_department_id uuid,
  p_requires_review boolean,
  p_semantic_status text,
  p_join_incident_id uuid DEFAULT NULL
)
RETURNS TABLE (
  complaint_id uuid,
  tracking_id text,
  incident_id uuid
)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_user_id uuid;
  v_tracking_id text;
  v_complaint_id uuid;
  v_incident_id uuid;
  v_incident_status text;
  v_incident_created timestamptz;
  v_inc_lat double precision;
  v_inc_lng double precision;
  v_complaint_status text;
  v_approx_lat double precision;
  v_approx_lng double precision;
  v_distinct_citizens integer;
  v_dept_name text;
  v_safe_incident_title text;
  v_dist_km double precision;
BEGIN
  v_user_id := auth.uid();
  IF v_user_id IS NULL THEN
    RAISE EXCEPTION 'Authentication required to submit a complaint.';
  END IF;

  IF length(trim(COALESCE(p_description, ''))) < 10 THEN
    RAISE EXCEPTION 'Complaint description must be at least 10 characters.';
  END IF;

  IF length(trim(COALESCE(p_locality, ''))) < 2 THEN
    RAISE EXCEPTION 'Locality is required.';
  END IF;

  v_tracking_id := public.generate_complaint_tracking_id();

  IF p_private_lat IS NOT NULL AND p_private_lng IS NOT NULL THEN
    v_approx_lat := round(p_private_lat::numeric, 2)::double precision;
    v_approx_lng := round(p_private_lng::numeric, 2)::double precision;
  END IF;

  IF p_join_incident_id IS NOT NULL THEN
    SELECT i.id, i.status, i.created_at, i.approx_lat, i.approx_lng
    INTO v_incident_id, v_incident_status, v_incident_created, v_inc_lat, v_inc_lng
    FROM public.incidents i
    WHERE i.id = p_join_incident_id;

    IF v_incident_id IS NULL THEN
      RAISE EXCEPTION 'Target incident not found.';
    END IF;

    IF v_incident_status IN ('resolved', 'disputed') THEN
      RAISE EXCEPTION 'Cannot join a resolved or disputed incident. Please submit a new report.';
    END IF;

    IF v_incident_created < now() - interval '7 days' THEN
      RAISE EXCEPTION 'Target incident is outside the 7-day duplicate joining window.';
    END IF;

    IF p_private_lat IS NOT NULL AND p_private_lng IS NOT NULL AND v_inc_lat IS NOT NULL AND v_inc_lng IS NOT NULL THEN
      v_dist_km := 6371.0 * acos(
        LEAST(1.0, GREATEST(-1.0,
          cos(radians(p_private_lat)) * cos(radians(v_inc_lat)) *
          cos(radians(v_inc_lng) - radians(p_private_lng)) +
          sin(radians(p_private_lat)) * sin(radians(v_inc_lat))
        ))
      );
      IF v_dist_km > 2.5 THEN
        RAISE EXCEPTION 'Target incident is outside geographic proximity for duplicate joining.';
      END IF;
    END IF;

    v_complaint_status := 'grouped';
  ELSE
    IF p_recommended_department_id IS NOT NULL THEN
      SELECT d.name INTO v_dept_name
      FROM public.departments d
      WHERE d.id = p_recommended_department_id;
    END IF;

    v_safe_incident_title := COALESCE(
      NULLIF(v_dept_name, ''),
      NULLIF(trim(p_optional_category), ''),
      'Civic Infrastructure'
    ) || ' Issue — ' || trim(p_locality);

    INSERT INTO public.incidents (
      title,
      locality,
      approx_lat,
      approx_lng,
      primary_department_id,
      status,
      priority_level,
      priority_score,
      report_count,
      unique_citizens,
      community_confirmations
    )
    VALUES (
      v_safe_incident_title,
      trim(p_locality),
      v_approx_lat,
      v_approx_lng,
      p_recommended_department_id,
      'open',
      CASE WHEN COALESCE(p_is_emergency, false) THEN 'high' ELSE 'standard' END,
      CASE WHEN COALESCE(p_is_emergency, false) THEN 75 ELSE 10 END,
      1,
      1,
      1
    )
    RETURNING id INTO v_incident_id;
    v_complaint_status := 'submitted';
  END IF;

  INSERT INTO public.complaints (
    citizen_id,
    tracking_id,
    title,
    description,
    language_code,
    locality,
    city,
    state,
    ward,
    landmark,
    optional_category,
    is_emergency,
    private_lat,
    private_lng,
    recommended_department_id,
    secondary_department_id,
    requires_review,
    semantic_status,
    matched_incident_id,
    status
  )
  VALUES (
    v_user_id,
    v_tracking_id,
    NULLIF(trim(p_title), ''),
    trim(p_description),
    COALESCE(NULLIF(trim(p_language_code), ''), 'en'),
    trim(p_locality),
    NULLIF(trim(p_city), ''),
    NULLIF(trim(p_state), ''),
    NULLIF(trim(p_ward), ''),
    NULLIF(trim(p_landmark), ''),
    NULLIF(trim(p_optional_category), ''),
    COALESCE(p_is_emergency, false),
    p_private_lat,
    p_private_lng,
    p_recommended_department_id,
    p_secondary_department_id,
    COALESCE(p_requires_review, true) OR COALESCE(p_is_emergency, false),
    CASE
      WHEN p_semantic_status IN ('pending', 'completed', 'unavailable', 'failed')
        THEN p_semantic_status
      ELSE 'pending'
    END,
    v_incident_id,
    v_complaint_status
  )
  RETURNING id INTO v_complaint_id;

  INSERT INTO public.incident_members (incident_id, complaint_id, confirmed_by_citizen)
  VALUES (v_incident_id, v_complaint_id, true)
  ON CONFLICT DO NOTHING;

  INSERT INTO public.community_confirmations (incident_id, citizen_id)
  VALUES (v_incident_id, v_user_id)
  ON CONFLICT DO NOTHING;

  IF p_join_incident_id IS NOT NULL THEN
    SELECT COUNT(DISTINCT c.citizen_id) INTO v_distinct_citizens
    FROM public.incident_members im
    JOIN public.complaints c ON c.id = im.complaint_id
    WHERE im.incident_id = v_incident_id;

    UPDATE public.incidents
    SET
      report_count = report_count + 1,
      unique_citizens = GREATEST(unique_citizens, v_distinct_citizens),
      community_confirmations = (
        SELECT COUNT(*) FROM public.community_confirmations cc WHERE cc.incident_id = v_incident_id
      ),
      updated_at = now()
    WHERE id = v_incident_id;
  END IF;

  INSERT INTO public.status_history (
    incident_id,
    actor_id,
    previous_status,
    new_status,
    public_note,
    is_internal
  )
  VALUES (
    v_incident_id,
    v_user_id,
    NULL,
    v_complaint_status,
    CASE
      WHEN p_join_incident_id IS NOT NULL THEN 'Citizen joined existing incident (' || v_tracking_id || ').'
      ELSE 'Complaint submitted and registered (' || v_tracking_id || ').'
    END,
    false
  );

  INSERT INTO public.notifications (user_id, title, body)
  VALUES (
    v_user_id,
    'Complaint Registered (' || v_tracking_id || ')',
    CASE
      WHEN p_join_incident_id IS NOT NULL THEN 'Your report has been linked to an active community incident in ' || trim(p_locality) || '.'
      ELSE 'Your complaint in ' || trim(p_locality) || ' has been received and assigned tracking ID ' || v_tracking_id || '.'
    END
  );

  RETURN QUERY SELECT v_complaint_id, v_tracking_id, v_incident_id;
END;
$$;

-- 8. Government Admin Officer & Department Performance RPC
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
