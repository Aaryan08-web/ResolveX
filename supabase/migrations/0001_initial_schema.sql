-- ResolveX Initial Schema Migration (PostgreSQL + pgvector + RLS)
-- Idempotent & ready for execution in the Supabase SQL Editor.
-- Strictly enforces citizen privacy, role separation, and single-model Param 2 vector storage.

CREATE EXTENSION IF NOT EXISTS "pgcrypto";
CREATE EXTENSION IF NOT EXISTS "vector";

-- Helper to read server-controlled role from JWT app_metadata
CREATE OR REPLACE FUNCTION public.is_authority()
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
AS $$
  SELECT COALESCE(
    (auth.jwt() -> 'app_metadata' ->> 'role') IN ('authority', 'admin'),
    false
  );
$$;

-- 1. Profiles (private citizen & authority metadata)
CREATE TABLE IF NOT EXISTS public.profiles (
  id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  full_name text NOT NULL DEFAULT '',
  preferred_language text NOT NULL DEFAULT 'en' CHECK (preferred_language IN ('en', 'hi', 'mr')),
  locality text,
  role text NOT NULL DEFAULT 'citizen' CHECK (role IN ('citizen', 'authority', 'admin')),
  department_id uuid,
  onboarding_completed boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

-- Automatically provision citizen profile on signup; never allows self-assigned authority role
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  INSERT INTO public.profiles (id, full_name, preferred_language, role, onboarding_completed)
  VALUES (
    NEW.id,
    COALESCE(NEW.raw_user_meta_data ->> 'full_name', ''),
    CASE
      WHEN (NEW.raw_user_meta_data ->> 'preferred_language') IN ('en', 'hi', 'mr')
        THEN NEW.raw_user_meta_data ->> 'preferred_language'
      ELSE 'en'
    END,
    'citizen',
    COALESCE((NEW.raw_user_meta_data ->> 'onboarding_completed')::boolean, false)
  )
  ON CONFLICT (id) DO NOTHING;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- Defense-in-depth trigger preventing non-authority users from altering role or department_id
CREATE OR REPLACE FUNCTION public.enforce_profile_immutable_columns()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF auth.role() = 'authenticated' AND NOT public.is_authority() THEN
    IF NEW.role IS DISTINCT FROM OLD.role THEN
      RAISE EXCEPTION 'Citizens cannot modify role.';
    END IF;
    IF NEW.department_id IS DISTINCT FROM OLD.department_id THEN
      RAISE EXCEPTION 'Citizens cannot modify department_id.';
    END IF;
  END IF;
  NEW.updated_at = now();
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_profiles_immutable_columns ON public.profiles;
CREATE TRIGGER trg_profiles_immutable_columns
  BEFORE UPDATE ON public.profiles
  FOR EACH ROW EXECUTE FUNCTION public.enforce_profile_immutable_columns();

-- Column-level privilege restriction on public.profiles
REVOKE UPDATE ON public.profiles FROM authenticated;
GRANT UPDATE (full_name, preferred_language, locality, onboarding_completed, updated_at)
  ON public.profiles TO authenticated;

-- 2. Civic Departments
CREATE TABLE IF NOT EXISTS public.departments (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  slug text UNIQUE NOT NULL,
  name text NOT NULL,
  description text NOT NULL,
  routing_examples text[] NOT NULL DEFAULT '{}',
  created_at timestamptz NOT NULL DEFAULT now()
);

INSERT INTO public.departments (slug, name, description)
VALUES
  ('water-supply', 'Water Supply', 'Drinking water supply, pipeline leaks, low pressure, and contamination.'),
  ('roads-infrastructure', 'Roads and Infrastructure', 'Potholes, damaged roads, footpaths, and speed breakers.'),
  ('electricity-streetlights', 'Electricity and Streetlights', 'Non-functional streetlights, exposed wiring, and public lighting.'),
  ('sanitation-waste', 'Sanitation and Waste Management', 'Garbage collection, overflowing bins, and street sweeping.'),
  ('drainage-sewage', 'Drainage and Sewage', 'Blocked storm drains, sewage overflow, and waterlogging.'),
  ('public-transport', 'Public Transport', 'Bus stops, shelters, and local transit signage.'),
  ('parks-public-spaces', 'Parks and Public Spaces', 'Public gardens, playgrounds, and civic open spaces.'),
  ('public-health-hygiene', 'Public Health and Hygiene', 'Mosquito breeding, vector control, and public sanitation hazards.'),
  ('other-civic-services', 'Other Civic Services', 'General municipal issues requiring human department review.')
ON CONFLICT (slug) DO NOTHING;

-- 3. Shared Incidents (public locality-level aggregation, zero citizen PII)
CREATE TABLE IF NOT EXISTS public.incidents (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title text NOT NULL,
  locality text NOT NULL,
  approx_lat double precision,
  approx_lng double precision,
  primary_department_id uuid REFERENCES public.departments(id),
  status text NOT NULL DEFAULT 'open' CHECK (status IN ('open', 'under_review', 'in_progress', 'resolved', 'disputed')),
  priority_level text NOT NULL DEFAULT 'standard' CHECK (priority_level IN ('critical', 'high', 'medium', 'standard')),
  priority_score integer NOT NULL DEFAULT 0,
  report_count integer NOT NULL DEFAULT 1,
  unique_citizens integer NOT NULL DEFAULT 1,
  community_confirmations integer NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

-- 4. Citizen Complaints (original reports always preserved)
CREATE TABLE IF NOT EXISTS public.complaints (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  citizen_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  description text NOT NULL,
  language_code text NOT NULL DEFAULT 'en',
  locality text NOT NULL,
  landmark text,
  optional_category text,
  is_emergency boolean NOT NULL DEFAULT false,
  recommended_department_id uuid REFERENCES public.departments(id),
  secondary_department_id uuid REFERENCES public.departments(id),
  requires_review boolean NOT NULL DEFAULT false,
  status text NOT NULL DEFAULT 'submitted' CHECK (status IN ('submitted', 'grouped', 'under_review', 'in_progress', 'resolved', 'disputed')),
  created_at timestamptz NOT NULL DEFAULT now()
);

-- 5. Complaint Embeddings (BharatGen Param 2 Embedding 1B, up to 2048 dims)
CREATE TABLE IF NOT EXISTS public.complaint_embeddings (
  complaint_id uuid PRIMARY KEY REFERENCES public.complaints(id) ON DELETE CASCADE,
  model_name text NOT NULL,
  dimension integer NOT NULL DEFAULT 2048 CHECK (dimension IN (2048, 1024, 512, 256)),
  embedding vector(2048) NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);

-- 6. Incident Members (links complaints to shared incidents without overwriting originals)
CREATE TABLE IF NOT EXISTS public.incident_members (
  incident_id uuid NOT NULL REFERENCES public.incidents(id) ON DELETE CASCADE,
  complaint_id uuid NOT NULL REFERENCES public.complaints(id) ON DELETE CASCADE,
  confirmed_by_citizen boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (incident_id, complaint_id)
);

-- 7. Community Confirmations (one per citizen; citizen_id protected by RLS)
CREATE TABLE IF NOT EXISTS public.community_confirmations (
  incident_id uuid NOT NULL REFERENCES public.incidents(id) ON DELETE CASCADE,
  citizen_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  created_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (incident_id, citizen_id)
);

-- Safe aggregate RPC exposing confirmation counts without exposing citizen_id
CREATE OR REPLACE FUNCTION public.get_incident_confirmation_count(target_incident_id uuid)
RETURNS bigint
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT COUNT(*)::bigint
  FROM public.community_confirmations
  WHERE incident_id = target_incident_id;
$$;

REVOKE ALL ON FUNCTION public.get_incident_confirmation_count(uuid) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.get_incident_confirmation_count(uuid) TO authenticated;

-- 8. Historical Resolutions & Embeddings
CREATE TABLE IF NOT EXISTS public.resolutions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  incident_id uuid REFERENCES public.incidents(id) ON DELETE SET NULL,
  department_id uuid REFERENCES public.departments(id),
  locality text NOT NULL,
  action_taken text NOT NULL,
  resolved_in_hours integer,
  verified_by_citizens boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.resolution_embeddings (
  resolution_id uuid PRIMARY KEY REFERENCES public.resolutions(id) ON DELETE CASCADE,
  model_name text NOT NULL,
  dimension integer NOT NULL DEFAULT 2048 CHECK (dimension IN (2048, 1024, 512, 256)),
  embedding vector(2048) NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);

-- 9. Resolution Verifications, Status History, Notifications & Audit Logs
CREATE TABLE IF NOT EXISTS public.resolution_verifications (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  resolution_id uuid NOT NULL REFERENCES public.resolutions(id) ON DELETE CASCADE,
  citizen_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  outcome text NOT NULL CHECK (outcome IN ('confirmed', 'disputed')),
  notes text,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.status_history (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  incident_id uuid NOT NULL REFERENCES public.incidents(id) ON DELETE CASCADE,
  actor_id uuid REFERENCES public.profiles(id) ON DELETE SET NULL,
  previous_status text,
  new_status text NOT NULL,
  public_note text,
  internal_note text,
  is_internal boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now()
);

-- Citizen-safe status history RPC: never exposes actor_id or internal_note
CREATE OR REPLACE FUNCTION public.get_citizen_status_history(target_incident_id uuid)
RETURNS TABLE (
  id uuid,
  incident_id uuid,
  previous_status text,
  new_status text,
  public_note text,
  created_at timestamptz
)
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT
    sh.id,
    sh.incident_id,
    sh.previous_status,
    sh.new_status,
    sh.public_note,
    sh.created_at
  FROM public.status_history sh
  WHERE sh.incident_id = target_incident_id
    AND sh.is_internal = false
  ORDER BY sh.created_at ASC;
$$;

REVOKE ALL ON FUNCTION public.get_citizen_status_history(uuid) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.get_citizen_status_history(uuid) TO authenticated;

CREATE TABLE IF NOT EXISTS public.notifications (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  title text NOT NULL,
  body text NOT NULL,
  read boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.audit_logs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  actor_id uuid REFERENCES public.profiles(id) ON DELETE SET NULL,
  action text NOT NULL,
  target_type text NOT NULL,
  target_id uuid,
  metadata jsonb NOT NULL DEFAULT '{}'::jsonb,
  created_at timestamptz NOT NULL DEFAULT now()
);

-- Indexes
CREATE INDEX IF NOT EXISTS idx_complaints_citizen_id ON public.complaints(citizen_id);
CREATE INDEX IF NOT EXISTS idx_complaints_locality ON public.complaints(locality);
CREATE INDEX IF NOT EXISTS idx_incidents_locality_status ON public.incidents(locality, status);
CREATE INDEX IF NOT EXISTS idx_notifications_user_read ON public.notifications(user_id, read);
CREATE INDEX IF NOT EXISTS idx_status_history_incident ON public.status_history(incident_id);

-- Enable Row Level Security (RLS) on all tables
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.departments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.incidents ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.complaints ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.complaint_embeddings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.incident_members ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.community_confirmations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.resolutions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.resolution_embeddings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.resolution_verifications ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.status_history ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.notifications ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.audit_logs ENABLE ROW LEVEL SECURITY;

-- RLS Policies (idempotent with DROP POLICY IF EXISTS)
DROP POLICY IF EXISTS "Users read own profile" ON public.profiles;
CREATE POLICY "Users read own profile"
  ON public.profiles FOR SELECT
  USING (auth.uid() = id OR public.is_authority());

DROP POLICY IF EXISTS "Users update own non-role profile fields" ON public.profiles;
CREATE POLICY "Users update own non-role profile fields"
  ON public.profiles FOR UPDATE
  USING (auth.uid() = id)
  WITH CHECK (
    auth.uid() = id
    AND role = (SELECT p.role FROM public.profiles p WHERE p.id = auth.uid())
    AND department_id IS NOT DISTINCT FROM (SELECT p.department_id FROM public.profiles p WHERE p.id = auth.uid())
  );

DROP POLICY IF EXISTS "Departments readable by authenticated users" ON public.departments;
CREATE POLICY "Departments readable by authenticated users"
  ON public.departments FOR SELECT
  USING (auth.role() = 'authenticated');

DROP POLICY IF EXISTS "Incidents readable by authenticated users" ON public.incidents;
CREATE POLICY "Incidents readable by authenticated users"
  ON public.incidents FOR SELECT
  USING (auth.role() = 'authenticated');

DROP POLICY IF EXISTS "Authorities manage incidents" ON public.incidents;
CREATE POLICY "Authorities manage incidents"
  ON public.incidents FOR ALL
  USING (public.is_authority())
  WITH CHECK (public.is_authority());

DROP POLICY IF EXISTS "Citizens read own complaints or authority reads all" ON public.complaints;
CREATE POLICY "Citizens read own complaints or authority reads all"
  ON public.complaints FOR SELECT
  USING (auth.uid() = citizen_id OR public.is_authority());

DROP POLICY IF EXISTS "Citizens insert own complaints" ON public.complaints;
CREATE POLICY "Citizens insert own complaints"
  ON public.complaints FOR INSERT
  WITH CHECK (auth.uid() = citizen_id);

-- incident_members: citizens see/link only their own complaints; authorities manage all
DROP POLICY IF EXISTS "Read own incident links or authority reads all" ON public.incident_members;
CREATE POLICY "Read own incident links or authority reads all"
  ON public.incident_members FOR SELECT
  USING (
    public.is_authority()
    OR EXISTS (
      SELECT 1 FROM public.complaints c
      WHERE c.id = complaint_id AND c.citizen_id = auth.uid()
    )
  );

DROP POLICY IF EXISTS "Citizens link own complaints to incidents" ON public.incident_members;
CREATE POLICY "Citizens link own complaints to incidents"
  ON public.incident_members FOR INSERT
  WITH CHECK (
    public.is_authority()
    OR EXISTS (
      SELECT 1 FROM public.complaints c
      WHERE c.id = complaint_id AND c.citizen_id = auth.uid()
    )
  );

DROP POLICY IF EXISTS "Authorities update or delete incident links" ON public.incident_members;
CREATE POLICY "Authorities update or delete incident links"
  ON public.incident_members FOR UPDATE
  USING (public.is_authority())
  WITH CHECK (public.is_authority());

-- community_confirmations: protect citizen_id (read own row or authority only)
DROP POLICY IF EXISTS "Authenticated users read confirmations" ON public.community_confirmations;
DROP POLICY IF EXISTS "Citizens read own confirmation or authority reads all" ON public.community_confirmations;
CREATE POLICY "Citizens read own confirmation or authority reads all"
  ON public.community_confirmations FOR SELECT
  USING (auth.uid() = citizen_id OR public.is_authority());

DROP POLICY IF EXISTS "Citizens insert own confirmation" ON public.community_confirmations;
CREATE POLICY "Citizens insert own confirmation"
  ON public.community_confirmations FOR INSERT
  WITH CHECK (auth.uid() = citizen_id);

-- status_history: authority-only direct SELECT (protects actor_id and internal_note);
-- citizens use get_citizen_status_history(uuid) RPC.
DROP POLICY IF EXISTS "Authenticated users read status history" ON public.status_history;
DROP POLICY IF EXISTS "Authorities read status history" ON public.status_history;
CREATE POLICY "Authorities read status history"
  ON public.status_history FOR SELECT
  USING (public.is_authority());

DROP POLICY IF EXISTS "Authorities insert status history" ON public.status_history;
CREATE POLICY "Authorities insert status history"
  ON public.status_history FOR INSERT
  WITH CHECK (public.is_authority());

-- Resolutions & verifications
DROP POLICY IF EXISTS "Authenticated users read resolutions" ON public.resolutions;
CREATE POLICY "Authenticated users read resolutions"
  ON public.resolutions FOR SELECT
  USING (auth.role() = 'authenticated');

DROP POLICY IF EXISTS "Authorities manage resolutions" ON public.resolutions;
CREATE POLICY "Authorities manage resolutions"
  ON public.resolutions FOR ALL
  USING (public.is_authority())
  WITH CHECK (public.is_authority());

DROP POLICY IF EXISTS "Citizens read own verifications or authority reads all" ON public.resolution_verifications;
CREATE POLICY "Citizens read own verifications or authority reads all"
  ON public.resolution_verifications FOR SELECT
  USING (auth.uid() = citizen_id OR public.is_authority());

DROP POLICY IF EXISTS "Citizens submit own resolution verification" ON public.resolution_verifications;
CREATE POLICY "Citizens submit own resolution verification"
  ON public.resolution_verifications FOR INSERT
  WITH CHECK (auth.uid() = citizen_id);

DROP POLICY IF EXISTS "Users read own notifications" ON public.notifications;
CREATE POLICY "Users read own notifications"
  ON public.notifications FOR SELECT
  USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users update own notifications" ON public.notifications;
CREATE POLICY "Users update own notifications"
  ON public.notifications FOR UPDATE
  USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "Authorities read audit logs" ON public.audit_logs;
CREATE POLICY "Authorities read audit logs"
  ON public.audit_logs FOR SELECT
  USING (public.is_authority());

DROP POLICY IF EXISTS "Authorities read complaint embeddings" ON public.complaint_embeddings;
CREATE POLICY "Authorities read complaint embeddings"
  ON public.complaint_embeddings FOR SELECT
  USING (public.is_authority());

DROP POLICY IF EXISTS "Authorities read resolution embeddings" ON public.resolution_embeddings;
CREATE POLICY "Authorities read resolution embeddings"
  ON public.resolution_embeddings FOR SELECT
  USING (public.is_authority());

-- Safe idempotent backfill for existing authenticated users without profile rows
INSERT INTO public.profiles (id, full_name, preferred_language, role, onboarding_completed)
SELECT
  u.id,
  COALESCE(u.raw_user_meta_data ->> 'full_name', ''),
  CASE
    WHEN (u.raw_user_meta_data ->> 'preferred_language') IN ('en', 'hi', 'mr')
      THEN u.raw_user_meta_data ->> 'preferred_language'
    ELSE 'en'
  END,
  'citizen',
  COALESCE((u.raw_user_meta_data ->> 'onboarding_completed')::boolean, false)
FROM auth.users u
LEFT JOIN public.profiles p ON p.id = u.id
WHERE p.id IS NULL
ON CONFLICT (id) DO NOTHING;
