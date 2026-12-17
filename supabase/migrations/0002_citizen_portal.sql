-- ResolveX Incremental Migration 0002: Citizen Portal
-- Run in Supabase SQL Editor AFTER 0001_initial_schema.sql.
-- Does NOT drop tables, truncate data, delete users, or disable RLS.

-- 1. Extend public.profiles with citizen-editable location & notification preferences
ALTER TABLE public.profiles
  ADD COLUMN IF NOT EXISTS city text,
  ADD COLUMN IF NOT EXISTS state text,
  ADD COLUMN IF NOT EXISTS ward text,
  ADD COLUMN IF NOT EXISTS avatar_url text,
  ADD COLUMN IF NOT EXISTS notification_preferences jsonb NOT NULL DEFAULT '{"in_app": true, "email": false}'::jsonb;

GRANT UPDATE (
  full_name,
  preferred_language,
  locality,
  city,
  state,
  ward,
  avatar_url,
  notification_preferences,
  onboarding_completed,
  updated_at
) ON public.profiles TO authenticated;

-- 2. Extend public.complaints with tracking ID, structured location, and semantic status
CREATE SEQUENCE IF NOT EXISTS public.complaint_tracking_seq START WITH 1 INCREMENT BY 1;

ALTER TABLE public.complaints
  ADD COLUMN IF NOT EXISTS tracking_id text UNIQUE,
  ADD COLUMN IF NOT EXISTS title text,
  ADD COLUMN IF NOT EXISTS state text,
  ADD COLUMN IF NOT EXISTS city text,
  ADD COLUMN IF NOT EXISTS ward text,
  ADD COLUMN IF NOT EXISTS private_lat double precision,
  ADD COLUMN IF NOT EXISTS private_lng double precision,
  ADD COLUMN IF NOT EXISTS semantic_status text NOT NULL DEFAULT 'pending'
    CHECK (semantic_status IN ('pending', 'completed', 'unavailable', 'failed')),
  ADD COLUMN IF NOT EXISTS matched_incident_id uuid REFERENCES public.incidents(id) ON DELETE SET NULL;

CREATE OR REPLACE FUNCTION public.generate_complaint_tracking_id()
RETURNS text
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  seq_val bigint;
  yr text;
BEGIN
  seq_val := nextval('public.complaint_tracking_seq');
  yr := to_char(now(), 'YYYY');
  RETURN 'RX-' || yr || '-' || lpad(seq_val::text, 6, '0');
END;
$$;

-- Backfill any existing complaints missing a tracking_id
UPDATE public.complaints
SET tracking_id = public.generate_complaint_tracking_id()
WHERE tracking_id IS NULL;

CREATE INDEX IF NOT EXISTS idx_complaints_tracking_id ON public.complaints(tracking_id);
CREATE INDEX IF NOT EXISTS idx_complaints_status ON public.complaints(status);
CREATE INDEX IF NOT EXISTS idx_complaints_created_at ON public.complaints(created_at DESC);

-- 3. Complaint Attachments table (private evidence references)
CREATE TABLE IF NOT EXISTS public.complaint_attachments (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  complaint_id uuid NOT NULL REFERENCES public.complaints(id) ON DELETE CASCADE,
  citizen_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  storage_path text NOT NULL,
  file_name text NOT NULL,
  mime_type text NOT NULL CHECK (mime_type IN ('image/jpeg', 'image/png', 'image/webp')),
  size_bytes integer NOT NULL CHECK (size_bytes > 0 AND size_bytes <= 5242880),
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_attachments_complaint_id ON public.complaint_attachments(complaint_id);

ALTER TABLE public.complaint_attachments ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Citizens read own attachments or authority reads all" ON public.complaint_attachments;
CREATE POLICY "Citizens read own attachments or authority reads all"
  ON public.complaint_attachments FOR SELECT
  USING (auth.uid() = citizen_id OR public.is_authority());

DROP POLICY IF EXISTS "Citizens insert own attachments" ON public.complaint_attachments;
CREATE POLICY "Citizens insert own attachments"
  ON public.complaint_attachments FOR INSERT
  WITH CHECK (auth.uid() = citizen_id);

DROP POLICY IF EXISTS "Citizens delete own attachments" ON public.complaint_attachments;
CREATE POLICY "Citizens delete own attachments"
  ON public.complaint_attachments FOR DELETE
  USING (auth.uid() = citizen_id);

-- 4. Private Storage Bucket for Complaint Evidence
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
  'complaint-evidence',
  'complaint-evidence',
  false,
  5242880,
  ARRAY['image/jpeg', 'image/png', 'image/webp']
)
ON CONFLICT (id) DO NOTHING;

DROP POLICY IF EXISTS "Citizens upload own evidence" ON storage.objects;
CREATE POLICY "Citizens upload own evidence"
  ON storage.objects FOR INSERT
  TO authenticated
  WITH CHECK (
    bucket_id = 'complaint-evidence'
    AND (storage.foldername(name))[1] = auth.uid()::text
  );

DROP POLICY IF EXISTS "Citizens read own evidence or authority reads all" ON storage.objects;
CREATE POLICY "Citizens read own evidence or authority reads all"
  ON storage.objects FOR SELECT
  TO authenticated
  USING (
    bucket_id = 'complaint-evidence'
    AND (
      (storage.foldername(name))[1] = auth.uid()::text
      OR public.is_authority()
    )
  );

DROP POLICY IF EXISTS "Citizens delete own evidence" ON storage.objects;
CREATE POLICY "Citizens delete own evidence"
  ON storage.objects FOR DELETE
  TO authenticated
  USING (
    bucket_id = 'complaint-evidence'
    AND (storage.foldername(name))[1] = auth.uid()::text
  );

-- 5. Atomic Citizen Complaint Submission RPC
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
  v_complaint_status text;
  v_approx_lat double precision;
  v_approx_lng double precision;
  v_distinct_citizens integer;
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

  -- Round coordinates to ~1km precision for public incident map privacy
  IF p_private_lat IS NOT NULL AND p_private_lng IS NOT NULL THEN
    v_approx_lat := round(p_private_lat::numeric, 2)::double precision;
    v_approx_lng := round(p_private_lng::numeric, 2)::double precision;
  END IF;

  IF p_join_incident_id IS NOT NULL THEN
    SELECT i.id INTO v_incident_id
    FROM public.incidents i
    WHERE i.id = p_join_incident_id;

    IF v_incident_id IS NULL THEN
      RAISE EXCEPTION 'Target incident not found.';
    END IF;
    v_complaint_status := 'grouped';
  ELSE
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
      COALESCE(NULLIF(trim(p_title), ''), left(trim(p_description), 90)),
      trim(p_locality),
      v_approx_lat,
      v_approx_lng,
      p_recommended_department_id,
      'open',
      CASE WHEN COALESCE(p_is_emergency, false) THEN 'critical' ELSE 'standard' END,
      CASE WHEN COALESCE(p_is_emergency, false) THEN 100 ELSE 10 END,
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
    COALESCE(p_requires_review, true),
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
      WHEN p_join_incident_id IS NOT NULL
        THEN 'Citizen report linked to existing shared incident (' || v_tracking_id || ').'
      ELSE 'Complaint submitted (' || v_tracking_id || ').'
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

REVOKE ALL ON FUNCTION public.submit_citizen_complaint(
  text, text, text, text, text, text, text, text, text, boolean,
  double precision, double precision, uuid, uuid, boolean, text, uuid
) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.submit_citizen_complaint(
  text, text, text, text, text, text, text, text, text, boolean,
  double precision, double precision, uuid, uuid, boolean, text, uuid
) TO authenticated;

-- 6. Atomic Community Incident Confirmation RPC (1 per user per incident)
CREATE OR REPLACE FUNCTION public.confirm_community_incident(target_incident_id uuid)
RETURNS TABLE (
  confirmed boolean,
  total_confirmations integer
)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_user_id uuid;
  v_inserted integer;
  v_count integer;
BEGIN
  v_user_id := auth.uid();
  IF v_user_id IS NULL THEN
    RAISE EXCEPTION 'Authentication required.';
  END IF;

  INSERT INTO public.community_confirmations (incident_id, citizen_id)
  VALUES (target_incident_id, v_user_id)
  ON CONFLICT DO NOTHING;

  GET DIAGNOSTICS v_inserted = ROW_COUNT;

  SELECT COUNT(*)::integer INTO v_count
  FROM public.community_confirmations
  WHERE incident_id = target_incident_id;

  UPDATE public.incidents
  SET community_confirmations = v_count, updated_at = now()
  WHERE id = target_incident_id;

  RETURN QUERY SELECT (v_inserted > 0), v_count;
END;
$$;

REVOKE ALL ON FUNCTION public.confirm_community_incident(uuid) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.confirm_community_incident(uuid) TO authenticated;

-- 7. Eligible Citizen Resolution Verification RPC
CREATE OR REPLACE FUNCTION public.verify_citizen_resolution(
  target_resolution_id uuid,
  verification_outcome text,
  verification_notes text DEFAULT NULL
)
RETURNS uuid
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_user_id uuid;
  v_incident_id uuid;
  v_is_associated boolean;
  v_verification_id uuid;
BEGIN
  v_user_id := auth.uid();
  IF v_user_id IS NULL THEN
    RAISE EXCEPTION 'Authentication required.';
  END IF;

  IF verification_outcome NOT IN ('confirmed', 'disputed') THEN
    RAISE EXCEPTION 'Outcome must be confirmed or disputed.';
  END IF;

  SELECT r.incident_id INTO v_incident_id
  FROM public.resolutions r
  WHERE r.id = target_resolution_id;

  IF v_incident_id IS NULL THEN
    RAISE EXCEPTION 'Resolution not found.';
  END IF;

  SELECT EXISTS (
    SELECT 1
    FROM public.incident_members im
    JOIN public.complaints c ON c.id = im.complaint_id
    WHERE im.incident_id = v_incident_id AND c.citizen_id = v_user_id
  ) OR EXISTS (
    SELECT 1
    FROM public.community_confirmations cc
    WHERE cc.incident_id = v_incident_id AND cc.citizen_id = v_user_id
  ) INTO v_is_associated;

  IF NOT v_is_associated THEN
    RAISE EXCEPTION 'Only citizens associated with this incident may verify its resolution.';
  END IF;

  INSERT INTO public.resolution_verifications (resolution_id, citizen_id, outcome, notes)
  VALUES (target_resolution_id, v_user_id, verification_outcome, NULLIF(trim(verification_notes), ''))
  RETURNING id INTO v_verification_id;

  IF verification_outcome = 'confirmed' THEN
    UPDATE public.resolutions SET verified_by_citizens = true WHERE id = target_resolution_id;
  ELSE
    UPDATE public.incidents SET status = 'disputed', updated_at = now() WHERE id = v_incident_id;
  END IF;

  INSERT INTO public.status_history (
    incident_id,
    actor_id,
    new_status,
    public_note,
    is_internal
  )
  VALUES (
    v_incident_id,
    v_user_id,
    CASE WHEN verification_outcome = 'confirmed' THEN 'resolved' ELSE 'disputed' END,
    CASE
      WHEN verification_outcome = 'confirmed' THEN 'Citizen confirmed resolution.'
      ELSE 'Citizen disputed resolution and requested review.'
    END,
    false
  );

  RETURN v_verification_id;
END;
$$;

REVOKE ALL ON FUNCTION public.verify_citizen_resolution(uuid, text, text) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.verify_citizen_resolution(uuid, text, text) TO authenticated;
