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

export interface DepartmentRecommendation {
  primaryDepartment: CivicDepartment;
  secondaryDepartment: CivicDepartment | null;
  requiresHumanReview: boolean;
  rationale: string;
}

/**
 * Deterministic Phase 1 boundary for department routing.
 * Phase 3 will combine Param 2 embeddings of complaint text with
 * predefined department descriptions and examples.
 */
export function buildRoutingSummary(
  primary: CivicDepartment,
  secondary: CivicDepartment | null,
  requiresHumanReview: boolean
): DepartmentRecommendation {
  return {
    primaryDepartment: primary,
    secondaryDepartment: secondary,
    requiresHumanReview,
    rationale: requiresHumanReview
      ? "Uncertain match flagged for human review before final assignment."
      : "Recommended via Param 2 semantic representation and department criteria.",
  };
}
