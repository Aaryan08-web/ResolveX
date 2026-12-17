export interface DuplicateCandidateSignals {
  semanticSimilarity: number;
  distanceMeters: number;
  timeDifferenceHours: number;
  sameCategory: boolean;
  incidentStatus: "open" | "under_review" | "resolved";
}

/**
 * Multi-factor duplicate assessment.
 * Never merges complaints based solely on embedding similarity;
 * requires citizen or authority confirmation.
 */
export function shouldSuggestDuplicate(signals: DuplicateCandidateSignals): {
  suggest: boolean;
  requiresConfirmation: true;
  reasons: string[];
} {
  const reasons: string[] = [];
  if (signals.semanticSimilarity >= 0.78) {
    reasons.push("High semantic alignment across complaint descriptions");
  }
  if (signals.distanceMeters <= 500) {
    reasons.push("Reported within 500m geographic proximity");
  }
  if (signals.timeDifferenceHours <= 72) {
    reasons.push("Submitted within a 72-hour window");
  }
  if (signals.sameCategory) {
    reasons.push("Matching civic category");
  }

  return {
    suggest:
      signals.semanticSimilarity >= 0.78 &&
      signals.distanceMeters <= 1000 &&
      signals.timeDifferenceHours <= 168,
    requiresConfirmation: true,
    reasons,
  };
}
