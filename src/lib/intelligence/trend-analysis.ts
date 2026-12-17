import type { TrendAlert } from "./index";

export interface LocalityWindowStat {
  locality: string;
  department: string;
  windowHours: number;
  observedCount: number;
  baselineCount: number;
}

/**
 * Conventional statistical spike detection for emerging civic issues.
 * Flags unusual increases relative to historical baselines for authority review.
 * Never claims guaranteed future predictions.
 */
export function detectEmergingTrends(
  stats: readonly LocalityWindowStat[],
  minAbsoluteCount = 3,
  minRatio = 2.0
): TrendAlert[] {
  const alerts: TrendAlert[] = [];

  for (const stat of stats) {
    const safeBaseline = Math.max(stat.baselineCount, 1);
    const ratio = stat.observedCount / safeBaseline;

    if (stat.observedCount >= minAbsoluteCount && ratio >= minRatio) {
      alerts.push({
        locality: stat.locality,
        department: stat.department,
        windowHours: stat.windowHours,
        observedCount: stat.observedCount,
        baselineCount: stat.baselineCount,
        requiresAuthorityReview: true,
      });
    }
  }

  return alerts.sort((a, b) => b.observedCount - a.observedCount);
}
