import type { CivicDepartment } from "./department-routing";

export interface ConnectedInfrastructureLink {
  relatedDepartment: CivicDepartment;
  investigationHint: string;
}

const INFRASTRUCTURE_GRAPH: Partial<
  Record<CivicDepartment, ConnectedInfrastructureLink[]>
> = {
  "Water Supply": [
    {
      relatedDepartment: "Roads and Infrastructure",
      investigationHint:
        "Pipeline leaks or trenching may affect nearby road surfaces; check for surface damage.",
    },
    {
      relatedDepartment: "Drainage and Sewage",
      investigationHint:
        "Sustained water overflow may overload nearby storm drains.",
    },
  ],
  "Drainage and Sewage": [
    {
      relatedDepartment: "Roads and Infrastructure",
      investigationHint:
        "Waterlogging from blocked drains frequently coincides with pothole formation.",
    },
    {
      relatedDepartment: "Public Health and Hygiene",
      investigationHint:
        "Stagnant sewage or drainage overflow may require vector-control inspection.",
    },
  ],
  "Roads and Infrastructure": [
    {
      relatedDepartment: "Drainage and Sewage",
      investigationHint:
        "Recurring road damage may indicate underlying drainage or waterlogging issues.",
    },
    {
      relatedDepartment: "Electricity and Streetlights",
      investigationHint:
        "Road hazards at night should be checked alongside nearby streetlight coverage.",
    },
  ],
  "Sanitation and Waste Management": [
    {
      relatedDepartment: "Drainage and Sewage",
      investigationHint:
        "Uncollected waste near gutters can block stormwater drains.",
    },
    {
      relatedDepartment: "Public Health and Hygiene",
      investigationHint:
        "Accumulated organic waste may create vector or sanitation hazards.",
    },
  ],
};

/**
 * Returns potential cross-department infrastructure relationships for authority review.
 * Never claims causation from embedding similarity.
 */
export function getConnectedInfrastructureLinks(
  primaryDepartment: CivicDepartment
): ConnectedInfrastructureLink[] {
  return INFRASTRUCTURE_GRAPH[primaryDepartment] ?? [];
}
