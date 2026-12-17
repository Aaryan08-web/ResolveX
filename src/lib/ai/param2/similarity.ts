/**
 * Pure mathematical vector similarity utilities for Param 2 embeddings.
 * Deterministic, zero external dependencies, safe for unit testing.
 */

export function dotProduct(a: readonly number[], b: readonly number[]): number {
  if (a.length !== b.length) {
    throw new Error(
      `Vector dimension mismatch: ${a.length} !== ${b.length}`
    );
  }
  let sum = 0;
  for (let i = 0; i < a.length; i++) {
    sum += a[i] * b[i];
  }
  return sum;
}

export function l2Norm(vector: readonly number[]): number {
  let sumSq = 0;
  for (let i = 0; i < vector.length; i++) {
    sumSq += vector[i] * vector[i];
  }
  return Math.sqrt(sumSq);
}

export function normalizeVector(vector: readonly number[]): number[] {
  if (vector.length === 0) {
    throw new Error("Cannot normalize an empty vector.");
  }
  const norm = l2Norm(vector);
  if (norm === 0) {
    throw new Error("Cannot normalize a zero vector.");
  }
  return vector.map((v) => v / norm);
}

/**
 * Computes cosine similarity in [-1, 1].
 * Returns 0 if either vector has zero magnitude.
 * Note: Cosine similarity is a geometric measure, NOT a probability of correctness.
 */
export function cosineSimilarity(
  a: readonly number[],
  b: readonly number[]
): number {
  if (a.length === 0 || b.length === 0) {
    throw new Error("Vectors must not be empty.");
  }
  if (a.length !== b.length) {
    throw new Error(
      `Vector dimension mismatch: ${a.length} !== ${b.length}`
    );
  }

  let dot = 0;
  let normA = 0;
  let normB = 0;
  for (let i = 0; i < a.length; i++) {
    dot += a[i] * b[i];
    normA += a[i] * a[i];
    normB += b[i] * b[i];
  }

  if (normA === 0 || normB === 0) {
    return 0;
  }

  const raw = dot / (Math.sqrt(normA) * Math.sqrt(normB));
  return Math.max(-1, Math.min(1, raw));
}

export interface RankedMatch<T> {
  item: T;
  similarity: number;
}

/**
 * Ranks candidate items by descending cosine similarity against a query vector.
 */
export function rankBySimilarity<T>(
  queryVector: readonly number[],
  candidates: readonly { item: T; vector: readonly number[] }[],
  minThreshold = -1
): RankedMatch<T>[] {
  const results: RankedMatch<T>[] = [];
  for (const candidate of candidates) {
    const similarity = cosineSimilarity(queryVector, candidate.vector);
    if (similarity >= minThreshold) {
      results.push({ item: candidate.item, similarity });
    }
  }
  results.sort((a, b) => b.similarity - a.similarity);
  return results;
}
