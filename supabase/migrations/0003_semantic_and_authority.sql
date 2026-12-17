-- ResolveX Incremental Migration 0003: Semantic Hardening & Authority Portal
-- Run in Supabase SQL Editor AFTER 0001_initial_schema.sql and 0002_citizen_portal.sql.

-- 1. Harden submit_citizen_complaint:
--    - Never publish private complaint description snippets as public incident titles
--    - Prevent joining resolved or disputed incidents
--    - Treat emergency selection as an urgency signal requiring authority review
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
  v_complaint_status text;
  v_approx_lat double precision;
  v_approx_lng double precision;
  v_distinct_citizens integer;
  v_dept_name text;
  v_safe_incident_title text;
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
    SELECT i.id, i.status INTO v_incident_id, v_incident_status
    FROM public.incidents i
    WHERE i.id = p_join_incident_id;

    IF v_incident_id IS NULL THEN
      RAISE EXCEPTION 'Target incident not found.';
    END IF;

    IF v_incident_status IN ('resolved', 'disputed') THEN
      RAISE EXCEPTION 'Cannot join a resolved or disputed incident. Please submit a new report.';
    END IF;

    v_complaint_status := 'grouped';
  ELSE
    -- Safe category/department + locality title (never leaks private description text)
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
    internal_note,
    is_internal
  )
  VALUES (
    v_incident_id,
    v_user_id,
    NULL,
    v_complaint_status,
    CASE
      WHEN p_join_incident_id IS NOT NULL
        THEN 'Citizen report linked to existing shared incident (' || v_tracking_id || ').'
      ELSE 'Complaint submitted (' || v_tracking_id || ').'
    END,
    CASE
      WHEN COALESCE(p_is_emergency, false)
        THEN 'Citizen flagged reported urgency/emergency signal; requires authority triage review.'
      ELSE NULL
    END,
    false
  );

  INSERT INTO public.notifications (user_id, title, body)
  VALUES (
    v_user_id,
    'Complaint Submitted (' || v_tracking_id || ')',
    'Your civic report in ' || trim(p_locality) || ' has been recorded.'
  );

  RETURN QUERY SELECT v_complaint_id, v_tracking_id, v_incident_id;
END;
$$;

-- 2. Citizen-owned embedding persistence RPC (server-validated)
CREATE OR REPLACE FUNCTION public.save_complaint_embedding(
  p_complaint_id uuid,
  p_model_name text,
  p_dimension integer,
  p_embedding vector(2048)
)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_user_id uuid;
  v_owner uuid;
BEGIN
  v_user_id := auth.uid();
  IF v_user_id IS NULL THEN
    RAISE EXCEPTION 'Authentication required.';
  END IF;

  SELECT c.citizen_id INTO v_owner
  FROM public.complaints c
  WHERE c.id = p_complaint_id;

  IF v_owner IS NULL OR (v_owner <> v_user_id AND NOT public.is_authority()) THEN
    RAISE EXCEPTION 'Not authorized to store embedding for this complaint.';
  END IF;

  INSERT INTO public.complaint_embeddings (complaint_id, model_name, dimension, embedding)
  VALUES (p_complaint_id, p_model_name, p_dimension, p_embedding)
  ON CONFLICT (complaint_id) DO UPDATE
  SET model_name = EXCLUDED.model_name,
      dimension = EXCLUDED.dimension,
      embedding = EXCLUDED.embedding;
END;
$$;

REVOKE ALL ON FUNCTION public.save_complaint_embedding(uuid, text, integer, vector) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.save_complaint_embedding(uuid, text, integer, vector) TO authenticated;

-- 3. Semantic Candidate Incident Matching RPC (citizen-safe summary only, never exposes PII)
CREATE OR REPLACE FUNCTION public.match_candidate_incidents(
  p_query_embedding vector(2048),
  p_min_similarity double precision DEFAULT 0.70,
  p_max_results integer DEFAULT 5
)
RETURNS TABLE (
  incident_id uuid,
  title text,
  locality text,
  approx_lat double precision,
  approx_lng double precision,
  primary_department_id uuid,
  status text,
  community_confirmations integer,
  created_at timestamptz,
  semantic_similarity double precision
)
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT DISTINCT ON (i.id)
    i.id AS incident_id,
    i.title,
    i.locality,
    i.approx_lat,
    i.approx_lng,
    i.primary_department_id,
    i.status,
    i.community_confirmations,
    i.created_at,
    (1 - (ce.embedding <=> p_query_embedding))::double precision AS semantic_similarity
  FROM public.incidents i
  JOIN public.incident_members im ON im.incident_id = i.id
  JOIN public.complaint_embeddings ce ON ce.complaint_id = im.complaint_id
  WHERE i.status IN ('open', 'under_review', 'in_progress')
    AND ce.dimension = 2048
    AND (1 - (ce.embedding <=> p_query_embedding)) >= p_min_similarity
  ORDER BY i.id, (ce.embedding <=> p_query_embedding) ASC
  LIMIT GREATEST(1, LEAST(p_max_results, 10));
$$;

REVOKE ALL ON FUNCTION public.match_candidate_incidents(vector, double precision, integer) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.match_candidate_incidents(vector, double precision, integer) TO authenticated;

-- 4. Authority Portal RPCs (strictly guarded by public.is_authority())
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
BEGIN
  v_actor_id := auth.uid();
  IF v_actor_id IS NULL OR NOT public.is_authority() THEN
    RAISE EXCEPTION 'Authority privileges required.';
  END IF;

  SELECT status INTO v_prev_status
  FROM public.incidents
  WHERE id = p_incident_id;

  IF v_prev_status IS NULL THEN
    RAISE EXCEPTION 'Incident not found.';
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
    incident_id,
    actor_id,
    previous_status,
    new_status,
    public_note,
    internal_note,
    is_internal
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

REVOKE ALL ON FUNCTION public.authority_update_incident(uuid, text, uuid, text, integer, text, text) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.authority_update_incident(uuid, text, uuid, text, integer, text, text) TO authenticated;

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
  v_resolution_id uuid;
BEGIN
  v_actor_id := auth.uid();
  IF v_actor_id IS NULL OR NOT public.is_authority() THEN
    RAISE EXCEPTION 'Authority privileges required.';
  END IF;

  SELECT locality, status INTO v_locality, v_prev_status
  FROM public.incidents
  WHERE id = p_incident_id;

  IF v_locality IS NULL THEN
    RAISE EXCEPTION 'Incident not found.';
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
    p_department_id,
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
    jsonb_build_object('incident_id', p_incident_id, 'department_id', p_department_id)
  );

  RETURN v_resolution_id;
END;
$$;

REVOKE ALL ON FUNCTION public.authority_record_resolution(uuid, uuid, text, integer) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.authority_record_resolution(uuid, uuid, text, integer) TO authenticated;
