import { embedCivicBatch } from "@/lib/ai/param2/embeddings";
import type { Param2Dimension } from "@/lib/ai/param2/types";
import {
  DEPARTMENT_PROFILES,
  type CivicDepartment,
} from "./department-routing";

export interface CachedDepartmentVector {
  department: CivicDepartment;
  vector: number[];
}

const departmentVectorCache = new Map<string, CachedDepartmentVector[]>();

/**
 * Returns cached department embeddings for the active model + dimension,
 * computing them once on first use to avoid regenerating all 9 department
 * vectors on every complaint.
 */
export async function getCachedDepartmentVectors(
  model: string,
  dimension: Param2Dimension
): Promise<CachedDepartmentVector[]> {
  const cacheKey = `${model}:${dimension}`;
  const existing = departmentVectorCache.get(cacheKey);
  if (existing && existing.length === DEPARTMENT_PROFILES.length) {
    return existing;
  }

  const inputs = DEPARTMENT_PROFILES.map(
    (profile) => `${profile.name}: ${profile.description}`
  );
  const response = await embedCivicBatch(inputs, dimension);

  const vectors: CachedDepartmentVector[] = DEPARTMENT_PROFILES.map(
    (profile, idx) => ({
      department: profile.name,
      vector: response.vectors[idx]?.embedding ?? [],
    })
  ).filter((entry) => entry.vector.length === dimension);

  if (vectors.length === DEPARTMENT_PROFILES.length) {
    departmentVectorCache.set(cacheKey, vectors);
  }

  return vectors;
}

export function clearDepartmentVectorCache(): void {
  departmentVectorCache.clear();
}
