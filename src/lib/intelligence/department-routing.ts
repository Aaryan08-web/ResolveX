import { cosineSimilarity } from "@/lib/ai/param2/similarity";

export const CIVIC_DEPARTMENTS = [
  "Water Supply",
  "Roads and Infrastructure",
  "Electricity and Streetlights",
  "Sanitation and Waste Management",
  "Drainage and Sewage",
  "Public Transport",
  "Parks and Public Spaces",
  "Public Health and Hygiene",
  "Other Civic Services",
] as const;

export type CivicDepartment = (typeof CIVIC_DEPARTMENTS)[number];

export interface DepartmentProfile {
  name: CivicDepartment;
  description: string;
}

export const DEPARTMENT_PROFILES: readonly DepartmentProfile[] = [
  {
    name: "Water Supply",
    description:
      "Drinking water supply interruption, no water in taps, low water pressure, leaking water pipeline, contaminated tap water.",
  },
  {
    name: "Roads and Infrastructure",
    description:
      "Damaged roads, deep potholes, broken footpath, uneven speed breakers, road surface cave-in, traffic hazard from road damage.",
  },
  {
    name: "Electricity and Streetlights",
    description:
      "Broken streetlight, dark footpath at night, flickering street lamp, fallen electric pole, exposed electrical cables.",
  },
  {
    name: "Sanitation and Waste Management",
    description:
      "Uncollected garbage, overflowing waste bin, missed garbage pickup, foul smell from waste pile, street sweeping needed.",
  },
  {
    name: "Drainage and Sewage",
    description:
      "Blocked storm drain, choked gutter, rainwater accumulation, waterlogging on road, sewage overflow, open manhole.",
  },
  {
    name: "Public Transport",
    description:
      "Damaged bus stop shelter, missing transit route signage, unsafe bus bay infrastructure.",
  },
  {
    name: "Parks and Public Spaces",
    description:
      "Broken park benches, overgrown public garden, damaged playground equipment, unmaintained civic open space.",
  },
  {
    name: "Public Health and Hygiene",
    description:
      "Stagnant water causing mosquito breeding, vector-borne disease risk, unsanitary public toilet, pest hazard.",
  },
  {
    name: "Other Civic Services",
    description:
      "General municipal grievance or civic infrastructure issue requiring human review across departments.",
  },
] as const;

export interface DepartmentScore {
  department: CivicDepartment;
  similarity: number;
}

export interface DepartmentRecommendation {
  primaryDepartment: CivicDepartment;
  secondaryDepartment: CivicDepartment | null;
  requiresHumanReview: boolean;
  rationale: string;
  rankedDepartments: DepartmentScore[];
}

export function buildRoutingSummary(
  primary: CivicDepartment,
  secondary: CivicDepartment | null,
  requiresHumanReview: boolean,
  rankedDepartments: DepartmentScore[] = []
): DepartmentRecommendation {
  return {
    primaryDepartment: primary,
    secondaryDepartment: secondary,
    requiresHumanReview,
    rationale: requiresHumanReview
      ? "Close similarity across top departments or low margin; flagged for human review."
      : "Recommended via Param 2 Embedding 1B cosine similarity and deterministic department criteria.",
    rankedDepartments,
  };
}

/**
 * Ranks canonical civic departments by cosine similarity against a complaint embedding.
 * Flags uncertain cases (small top-2 margin or low similarity) for human review.
 */
export function rankDepartmentsByEmbedding(
  complaintVector: readonly number[],
  departmentVectors: ReadonlyArray<{
    department: CivicDepartment;
    vector: readonly number[];
  }>
): DepartmentRecommendation {
  if (departmentVectors.length === 0) {
    return buildRoutingSummary("Other Civic Services", null, true, []);
  }

  const scored: DepartmentScore[] = departmentVectors
    .map((item) => ({
      department: item.department,
      similarity: cosineSimilarity(complaintVector, item.vector),
    }))
    .sort((a, b) => b.similarity - a.similarity);

  const top = scored[0];
  const second = scored[1] ?? null;
  const margin = second ? top.similarity - second.similarity : 1;
  const requiresHumanReview = top.similarity < 0.25 || margin < 0.04;

  return buildRoutingSummary(
    top.department,
    second ? second.department : null,
    requiresHumanReview,
    scored
  );
}
