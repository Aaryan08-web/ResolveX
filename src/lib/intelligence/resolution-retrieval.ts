import { rankBySimilarity } from "@/lib/ai/param2/similarity";
import type { ResolutionRecord } from "./index";

export interface ResolutionCandidate {
  record: ResolutionRecord;
  embedding: readonly number[];
}

export interface RetrievedResolutionMatch {
  record: ResolutionRecord;
  similarity: number;
  sameLocality: boolean;
}

/**
 * Retrieves verified historical resolutions ranked by Param 2 cosine similarity.
 * Never generates synthetic advice; returns original recorded resolutions only.
 */
export function retrieveSimilarResolutions(
  queryVector: readonly number[],
  candidates: readonly ResolutionCandidate[],
  queryLocality: string,
  minSimilarity = 0.55,
  limit = 5
): RetrievedResolutionMatch[] {
  const ranked = rankBySimilarity(
    queryVector,
    candidates.map((c) => ({ item: c.record, vector: c.embedding })),
    minSimilarity
  );

  const normalizedLocality = queryLocality.trim().toLowerCase();

  return ranked.slice(0, limit).map((match) => ({
    record: match.item,
    similarity: match.similarity,
    sameLocality:
      match.item.locality.trim().toLowerCase() === normalizedLocality,
  }));
}
