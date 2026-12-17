-- ResolveX Incremental Migration 0007: Phase 9 Consolidated Notifications & Demo Isolation
-- Safe to rerun (idempotent). Run in Supabase SQL Editor AFTER 0001 through 0006.

-- 1. Explicit is_demo flag for safe demo seeding & isolated reset
ALTER TABLE public.incidents ADD COLUMN IF NOT EXISTS is_demo boolean NOT NULL DEFAULT false;
ALTER TABLE public.complaints ADD COLUMN IF NOT EXISTS is_demo boolean NOT NULL DEFAULT false;
ALTER TABLE public.resolutions ADD COLUMN IF NOT EXISTS is_demo boolean NOT NULL DEFAULT false;
ALTER TABLE public.incident_department_links ADD COLUMN IF NOT EXISTS is_demo boolean NOT NULL DEFAULT false;

CREATE INDEX IF NOT EXISTS idx_incidents_is_demo ON public.incidents(is_demo) WHERE is_demo = true;
CREATE INDEX IF NOT EXISTS idx_complaints_is_demo ON public.complaints(is_demo) WHERE is_demo = true;

-- 2. Single Government Action -> Synchronize all linked complaints + send ONE notification per distinct citizen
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
  v_locality text;
  v_new_status text;
BEGIN
  v_actor_id := auth.uid();
  IF v_actor_id IS NULL OR NOT public.can_access_incident(p_incident_id) THEN
    RAISE EXCEPTION 'Department officer is not authorized for this incident.';
  END IF;

  SELECT status, primary_department_id, locality
  INTO v_prev_status, v_primary_dept, v_locality
  FROM public.incidents
  WHERE id = p_incident_id;

  IF v_prev_status IS NULL THEN
    RAISE EXCEPTION 'Incident not found.';
  END IF;

  IF p_department_id IS NOT NULL AND p_department_id IS DISTINCT FROM v_primary_dept AND NOT public.is_admin() THEN
    RAISE EXCEPTION 'Only Government Admin can reassign primary departments.';
  END IF;

  v_new_status := COALESCE(NULLIF(p_status, ''), v_prev_status);

  UPDATE public.incidents
  SET
    status = v_new_status,
    primary_department_id = COALESCE(p_department_id, primary_department_id),
    priority_level = COALESCE(NULLIF(p_priority_level, ''), priority_level),
    priority_score = COALESCE(p_priority_score, priority_score),
    updated_at = now()
  WHERE id = p_incident_id;

  UPDATE public.complaints
  SET
    status = v_new_status,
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
    v_new_status,
    NULLIF(trim(p_public_note), ''),
    NULLIF(trim(p_internal_note), ''),
    (NULLIF(trim(p_public_note), '') IS NULL AND NULLIF(trim(p_internal_note), '') IS NOT NULL)
  );

  -- Send ONE notification per distinct affected citizen when status changes
  IF v_new_status IS DISTINCT FROM v_prev_status THEN
    INSERT INTO public.notifications (user_id, title, body)
    SELECT
      c.citizen_id,
      'Incident Status Updated: ' || replace(initcap(replace(v_new_status, '_', ' ')), '  ', ' '),
      'Your report(s) (' || COALESCE(STRING_AGG(DISTINCT c.tracking_id, ', '), 'Incident') || ') in ' || v_locality || ' moved from ' || replace(v_prev_status, '_', ' ') || ' to ' || replace(v_new_status, '_', ' ') || '.'
    FROM public.complaints c
    WHERE c.matched_incident_id = p_incident_id
    GROUP BY c.citizen_id;
  END IF;

  INSERT INTO public.audit_logs (actor_id, action, target_type, target_id, metadata)
  VALUES (
    v_actor_id,
    'authority_update_incident',
    'incident',
    p_incident_id,
    jsonb_build_object(
      'previous_status', v_prev_status,
      'new_status', v_new_status,
      'department_id', p_department_id,
      'priority_level', p_priority_level
    )
  );
END;
$$;

-- 3. Ensure authority_record_resolution also sends ONE notification per distinct citizen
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
  SELECT
    c.citizen_id,
    'Resolution Recorded (' || COALESCE(MIN(c.tracking_id), 'Incident') || ')',
    'An authority has marked your reported issue(s) (' || COALESCE(STRING_AGG(DISTINCT c.tracking_id, ', '), 'Incident') || ') in ' || v_locality || ' as resolved. Please verify the outcome.'
  FROM public.complaints c
  WHERE c.matched_incident_id = p_incident_id
  GROUP BY c.citizen_id;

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
