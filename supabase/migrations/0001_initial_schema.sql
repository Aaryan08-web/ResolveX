-- ResolveX Initial Schema Migration (PostgreSQL + pgvector + RLS)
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

-- 7. Community Confirmations (prevents duplicate confirmations by the same citizen)
CREATE TABLE IF NOT EXISTS public.community_confirmations (
  incident_id uuid NOT NULL REFERENCES public.incidents(id) ON DELETE CASCADE,
  citizen_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  created_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (incident_id, citizen_id)
);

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
  note text,
  created_at timestamptz NOT NULL DEFAULT now()
);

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

-- RLS Policies
-- Profiles: users read/update own profile only (role cannot be self-escalated)
CREATE POLICY "Users read own profile"
  ON public.profiles FOR SELECT
  USING (auth.uid() = id OR public.is_authority());

CREATE POLICY "Users update own non-role profile fields"
  ON public.profiles FOR UPDATE
  USING (auth.uid() = id)
  WITH CHECK (auth.uid() = id AND role = (SELECT p.role FROM public.profiles p WHERE p.id = auth.uid()));

-- Departments: readable by authenticated users
CREATE POLICY "Departments readable by authenticated users"
  ON public.departments FOR SELECT
  USING (auth.role() = 'authenticated');

-- Incidents: readable by authenticated users; writable by authorities
CREATE POLICY "Incidents readable by authenticated users"
  ON public.incidents FOR SELECT
  USING (auth.role() = 'authenticated');

CREATE POLICY "Authorities manage incidents"
  ON public.incidents FOR ALL
  USING (public.is_authority())
  WITH CHECK (public.is_authority());

-- Complaints: citizens manage their own; authorities can read all
CREATE POLICY "Citizens read own complaints or authority reads all"
  ON public.complaints FOR SELECT
  USING (auth.uid() = citizen_id OR public.is_authority());

CREATE POLICY "Citizens insert own complaints"
  ON public.complaints FOR INSERT
  WITH CHECK (auth.uid() = citizen_id);

-- Community confirmations: one per citizen
CREATE POLICY "Authenticated users read confirmations"
  ON public.community_confirmations FOR SELECT
  USING (auth.role() = 'authenticated');

CREATE POLICY "Citizens insert own confirmation"
  ON public.community_confirmations FOR INSERT
  WITH CHECK (auth.uid() = citizen_id);

-- Resolutions & verifications
CREATE POLICY "Authenticated users read resolutions"
  ON public.resolutions FOR SELECT
  USING (auth.role() = 'authenticated');

CREATE POLICY "Authorities manage resolutions"
  ON public.resolutions FOR ALL
  USING (public.is_authority())
  WITH CHECK (public.is_authority());

CREATE POLICY "Citizens submit own resolution verification"
  ON public.resolution_verifications FOR INSERT
  WITH CHECK (auth.uid() = citizen_id);

CREATE POLICY "Users read own notifications"
  ON public.notifications FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Users update own notifications"
  ON public.notifications FOR UPDATE
  USING (auth.uid() = user_id);

-- Audit logs & embeddings: authority/server-only read
CREATE POLICY "Authorities read audit logs"
  ON public.audit_logs FOR SELECT
  USING (public.is_authority());

CREATE POLICY "Authorities read complaint embeddings"
  ON public.complaint_embeddings FOR SELECT
  USING (public.is_authority());

CREATE POLICY "Authorities read resolution embeddings"
  ON public.resolution_embeddings FOR SELECT
  USING (public.is_authority());
