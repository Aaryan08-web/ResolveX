export interface IncidentGroupSummary {
  incidentId: string;
  reportCount: number;
  uniqueCitizens: number;
  communityConfirmations: number;
  status: "open" | "under_review" | "in_progress" | "resolved" | "disputed";
}

export interface ResolutionRecord {
  id: string;
  department: string;
  actionTaken: string;
  resolvedInHours: number;
  verifiedByCitizens: boolean;
  locality: string;
}

export interface RecurrenceCheckResult {
  potentialRecurrence: boolean;
  matchedResolutionId: string | null;
  requiresReview: boolean;
}

export interface TrendAlert {
  locality: string;
  department: string;
  windowHours: number;
  observedCount: number;
  baselineCount: number;
  requiresAuthorityReview: true;
}
