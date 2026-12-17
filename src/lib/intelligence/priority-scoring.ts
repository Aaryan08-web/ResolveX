export interface PriorityFactors {
  uniqueCitizenConfirmations: number;
  isSafetyOrEmergency: boolean;
  hoursUnresolved: number;
  recurrenceCount: number;
  recentComplaintGrowthRate: number;
}

export interface PriorityAssessment {
  level: "critical" | "high" | "medium" | "standard";
  score: number;
  explanation: string[];
  humanOverrideAllowed: true;
}

/**
 * Transparent, deterministic priority scoring.
 * Emergency issues never depend exclusively on popularity or automated scoring.
 */
export function computeTransparentPriority(
  factors: PriorityFactors
): PriorityAssessment {
  const explanation: string[] = [];

  if (factors.isSafetyOrEmergency) {
    explanation.push("Flagged as safety/emergency issue (bypasses popularity gating)");
    return {
      level: "critical",
      score: 100,
      explanation,
      humanOverrideAllowed: true,
    };
  }

  const confirmationScore = Math.min(factors.uniqueCitizenConfirmations * 5, 35);
  const durationScore = Math.min(Math.floor(factors.hoursUnresolved / 12) * 3, 25);
  const recurrenceScore = Math.min(factors.recurrenceCount * 10, 20);
  const growthScore = Math.min(Math.round(factors.recentComplaintGrowthRate * 10), 20);

  const total = confirmationScore + durationScore + recurrenceScore + growthScore;

  if (confirmationScore > 0) {
    explanation.push(`${factors.uniqueCitizenConfirmations} independent citizen confirmations`);
  }
  if (durationScore > 0) {
    explanation.push(`${factors.hoursUnresolved} hours unresolved`);
  }
  if (recurrenceScore > 0) {
    explanation.push(`${factors.recurrenceCount} prior recurrence(s) recorded`);
  }
  if (growthScore > 0) {
    explanation.push("Elevated reporting rate in locality");
  }

  const level =
    total >= 70 ? "high" : total >= 40 ? "medium" : "standard";

  return {
    level,
    score: total,
    explanation,
    humanOverrideAllowed: true,
  };
}
