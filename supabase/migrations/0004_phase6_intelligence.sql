-- ResolveX Incremental Migration 0004: Phase 6 Semantic Ranking & Resolution Memory
-- Run in Supabase SQL Editor AFTER 0001, 0002, and 0003.

-- 1. Fix match_candidate_incidents SQL ranking:
--    Select best embedding per incident first, then order ALL candidates by similarity DESC before LIMIT.
CREATE OR REPLACE FUNCTION public.match_candidate_incidents(
  p_query_embedding vector(2048),
  p_min_similarity double precision DEFAULT 0.72,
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
  WITH best_per_incident AS (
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
  )
  SELECT *
  FROM best_per_incident
  ORDER BY semantic_similarity DESC
  LIMIT GREATEST(1, LEAST(p_max_results, 10));
$$;

-- 2. Save Resolution Embedding RPC (Authority-only)
CREATE OR REPLACE FUNCTION public.save_resolution_embedding(
  p_resolution_id uuid,
  p_model_name text,
  p_dimension integer,
  p_embedding vector(2048)
)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF auth.uid() IS NULL OR NOT public.is_authority() THEN
    RAISE EXCEPTION 'Authority privileges required to store resolution embeddings.';
  END IF;

  INSERT INTO public.resolution_embeddings (resolution_id, model_name, dimension, embedding)
  VALUES (p_resolution_id, p_model_name, p_dimension, p_embedding)
  ON CONFLICT (resolution_id) DO UPDATE
  SET model_name = EXCLUDED.model_name,
      dimension = EXCLUDED.dimension,
      embedding = EXCLUDED.embedding;
END;
$$;

REVOKE ALL ON FUNCTION public.save_resolution_embedding(uuid, text, integer, vector) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.save_resolution_embedding(uuid, text, integer, vector) TO authenticated;

-- 3. Match Similar Historical Resolutions RPC (Authenticated citizen & authority search)
CREATE OR REPLACE FUNCTION public.match_similar_resolutions(
  p_query_embedding vector(2048),
  p_min_similarity double precision DEFAULT 0.55,
  p_max_results integer DEFAULT 6
)
RETURNS TABLE (
  resolution_id uuid,
  incident_id uuid,
  department_id uuid,
  locality text,
  action_taken text,
  resolved_in_hours integer,
  verified_by_citizens boolean,
  created_at timestamptz,
  semantic_similarity double precision
)
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT
    r.id AS resolution_id,
    r.incident_id,
    r.department_id,
    r.locality,
    r.action_taken,
    r.resolved_in_hours,
    r.verified_by_citizens,
    r.created_at,
    (1 - (re.embedding <=> p_query_embedding))::double precision AS semantic_similarity
  FROM public.resolutions r
  JOIN public.resolution_embeddings re ON re.resolution_id = r.id
  WHERE re.dimension = 2048
    AND (1 - (re.embedding <=> p_query_embedding)) >= p_min_similarity
  ORDER BY (re.embedding <=> p_query_embedding) ASC
  LIMIT GREATEST(1, LEAST(p_max_results, 15));
$$;

REVOKE ALL ON FUNCTION public.match_similar_resolutions(vector, double precision, integer) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.match_similar_resolutions(vector, double precision, integer) TO authenticated;
