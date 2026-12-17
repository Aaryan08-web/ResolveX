import { describe, expect, it } from "vitest";
import { rankDepartmentsByEmbedding } from "@/lib/intelligence/department-routing";
import { retrieveSimilarResolutions } from "@/lib/intelligence/resolution-retrieval";
import { detectEmergingTrends } from "@/lib/intelligence/trend-analysis";

describe("Phase 3 Semantic Intelligence Engine", () => {
  it("ranks departments by embedding similarity and flags close margins for human review", () => {
    const clearMatch = rankDepartmentsByEmbedding(
      [1, 0, 0],
      [
        { department: "Water Supply", vector: [0.95, 0.05, 0] },
        { department: "Roads and Infrastructure", vector: [0.1, 0.9, 0] },
      ]
    );
    expect(clearMatch.primaryDepartment).toBe("Water Supply");
    expect(clearMatch.secondaryDepartment).toBe("Roads and Infrastructure");
    expect(clearMatch.requiresHumanReview).toBe(false);

    const uncertainMatch = rankDepartmentsByEmbedding(
      [0.7, 0.7, 0],
      [
        { department: "Drainage and Sewage", vector: [0.71, 0.69, 0] },
        { department: "Roads and Infrastructure", vector: [0.69, 0.71, 0] },
      ]
    );
    expect(uncertainMatch.requiresHumanReview).toBe(true);
  });

  it("retrieves similar verified historical resolutions above threshold", () => {
    const matches = retrieveSimilarResolutions(
      [1, 0, 0],
      [
        {
          record: {
            id: "res-1",
            department: "Drainage and Sewage",
            actionTaken: "Desilted storm drain",
            resolvedInHours: 24,
            verifiedByCitizens: true,
            locality: "Powai, Mumbai",
          },
          embedding: [0.92, 0.08, 0],
        },
        {
          record: {
            id: "res-2",
            department: "Public Transport",
            actionTaken: "Repainted bus stop",
            resolvedInHours: 48,
            verifiedByCitizens: true,
            locality: "Dadar, Mumbai",
          },
          embedding: [0.1, 0.9, 0],
        },
      ],
      "Powai, Mumbai"
    );

    expect(matches).toHaveLength(1);
    expect(matches[0].record.id).toBe("res-1");
    expect(matches[0].sameLocality).toBe(true);
  });

  it("detects emerging statistical spikes for authority review", () => {
    const alerts = detectEmergingTrends([
      {
        locality: "Powai, Mumbai",
        department: "Water Supply",
        windowHours: 24,
        observedCount: 7,
        baselineCount: 2,
      },
      {
        locality: "Dadar, Mumbai",
        department: "Roads and Infrastructure",
        windowHours: 24,
        observedCount: 2,
        baselineCount: 2,
      },
    ]);

    expect(alerts).toHaveLength(1);
    expect(alerts[0].locality).toBe("Powai, Mumbai");
    expect(alerts[0].requiresAuthorityReview).toBe(true);
  });
});
