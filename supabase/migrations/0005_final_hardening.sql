-- ResolveX Incremental Migration 0005: Final Hardening
-- Run in Supabase SQL Editor AFTER 0001, 0002, 0003, and 0004.

CREATE INDEX IF NOT EXISTS idx_resolutions_incident_id
  ON public.resolutions(incident_id);

CREATE INDEX IF NOT EXISTS idx_resolution_verifications_resolution_id
  ON public.resolution_verifications(resolution_id);

-- Authority-only dispute summary helper
CREATE OR REPLACE FUNCTION public.get_authority_dispute_summary()
RETURNS TABLE (
  resolution_id uuid,
  confirmed_count bigint,
  disputed_count bigint
)
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT
    rv.resolution_id,
    COUNT(*) FILTER (WHERE rv.outcome = 'confirmed') AS confirmed_count,
    COUNT(*) FILTER (WHERE rv.outcome = 'disputed') AS disputed_count
  FROM public.resolution_verifications rv
  WHERE public.is_authority()
  GROUP BY rv.resolution_id;
$$;

REVOKE ALL ON FUNCTION public.get_authority_dispute_summary() FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.get_authority_dispute_summary() TO authenticated;
