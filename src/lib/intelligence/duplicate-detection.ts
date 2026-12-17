export interface DuplicateCandidateSignals {
  semanticSimilarity: number;
  distanceMeters: number | null;
  localityMatch: boolean;
  timeDifferenceHours: number;
  sameCategory: boolean;
  incidentStatus: "open" | "under_review" | "resolved";
}

/**
 * Multi-factor duplicate assessment.
 * - Never invents artificial distances when coordinates are unavailable.
 * - Never merges complaints based solely on embedding similarity.
 * - Requires citizen confirmation before linking.
 */
export function shouldSuggestDuplicate(signals: DuplicateCandidateSignals): {
  suggest: boolean;
  requiresConfirmation: true;
  distanceUnknown: boolean;
  reasons: string[];
} {
  const reasons: string[] = [];
  const distanceUnknown = signals.distanceMeters === null;

  if (signals.semanticSimilarity >= 0.78) {
    reasons.push("High semantic alignment across complaint descriptions");
  }

  if (signals.distanceMeters !== null) {
    if (signals.distanceMeters <= 1000) {
      reasons.push(
        `Within ${Math.round(signals.distanceMeters)}m geographic proximity`
      );
    }
  } else if (signals.localityMatch) {
    reasons.push("Matching locality (exact distance unavailable)");
  }

  if (signals.timeDifferenceHours <= 72) {
    reasons.push("Submitted within a 72-hour window");
  }
  if (signals.sameCategory) {
    reasons.push("Matching civic category");
  }

  const locationOk =
    signals.distanceMeters !== null
      ? signals.distanceMeters <= 1000
      : signals.localityMatch;

  return {
    suggest:
      signals.semanticSimilarity >= 0.78 &&
      locationOk &&
      signals.timeDifferenceHours <= 168,
    requiresConfirmation: true,
    distanceUnknown,
    reasons,
  };
}
