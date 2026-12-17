import { describe, expect, it } from "vitest";
import {
  cosineSimilarity,
  dotProduct,
  l2Norm,
  normalizeVector,
  rankBySimilarity,
} from "@/lib/ai/param2/similarity";
import {
  getParam2ServiceStatus,
  Param2ConfigurationError,
} from "@/lib/ai/param2/configuration";
import { embedCivicText } from "@/lib/ai/param2/embeddings";
import { shouldSuggestDuplicate } from "@/lib/intelligence/duplicate-detection";
import { computeTransparentPriority } from "@/lib/intelligence/priority-scoring";

describe("Param 2 Pure Mathematical Similarity Utilities", () => {
  it("computes exact cosine similarity of 1 for identical vectors", () => {
    const v = [0.5, 0.25, -0.75, 1.2];
    expect(cosineSimilarity(v, v)).toBeCloseTo(1, 6);
  });

  it("computes cosine similarity of 0 for orthogonal vectors", () => {
    expect(cosineSimilarity([1, 0, 0], [0, 1, 0])).toBeCloseTo(0, 6);
  });

  it("computes cosine similarity of -1 for opposite vectors", () => {
    expect(cosineSimilarity([1, -2, 3], [-1, 2, -3])).toBeCloseTo(-1, 6);
  });

  it("handles zero-magnitude vectors safely without NaN", () => {
    expect(cosineSimilarity([0, 0, 0], [1, 2, 3])).toBe(0);
  });

  it("throws on mismatched vector dimensions", () => {
    expect(() => cosineSimilarity([1, 2], [1, 2, 3])).toThrow(
      "Vector dimension mismatch"
    );
    expect(() => dotProduct([1], [1, 2])).toThrow(
      "Vector dimension mismatch"
    );
  });

  it("normalizes vectors to unit L2 norm", () => {
    const normalized = normalizeVector([3, 4]);
    expect(l2Norm(normalized)).toBeCloseTo(1, 6);
    expect(normalized[0]).toBeCloseTo(0.6, 6);
    expect(normalized[1]).toBeCloseTo(0.8, 6);
  });

  it("ranks candidates in descending order of cosine similarity", () => {
    const query = [1, 0, 0];
    const ranked = rankBySimilarity(query, [
      { item: "low", vector: [0.1, 0.9, 0] },
      { item: "high", vector: [0.95, 0.05, 0] },
      { item: "mid", vector: [0.6, 0.6, 0] },
    ]);
    expect(ranked.map((r) => r.item)).toEqual(["high", "mid", "low"]);
  });
});

describe("Param 2 Service Boundary & Configuration", () => {
  it("reports unconfigured when environment variables are absent", () => {
    const status = getParam2ServiceStatus();
    expect(status.configured).toBe(false);
    if (!status.configured) {
      expect(status.missingKeys).toContain("PARAM2_API_KEY");
    }
  });

  it("throws Param2ConfigurationError instead of generating fake embeddings", async () => {
    await expect(embedCivicText("No water supply in Powai, Mumbai")).rejects.toThrow(
      Param2ConfigurationError
    );
  });
});

describe("Deterministic Civic Intelligence Rules", () => {
  it("requires confirmation when suggesting duplicate complaints", () => {
    const result = shouldSuggestDuplicate({
      semanticSimilarity: 0.89,
      distanceMeters: 300,
      localityMatch: true,
      timeDifferenceHours: 12,
      sameCategory: true,
      incidentStatus: "open",
    });
    expect(result.suggest).toBe(true);
    expect(result.requiresConfirmation).toBe(true);
    expect(result.distanceUnknown).toBe(false);
    expect(result.reasons.length).toBeGreaterThan(0);
  });

  it("prioritizes safety/emergency issues regardless of confirmation count", () => {
    const result = computeTransparentPriority({
      uniqueCitizenConfirmations: 1,
      isSafetyOrEmergency: true,
      hoursUnresolved: 1,
      recurrenceCount: 0,
      recentComplaintGrowthRate: 0,
    });
    expect(result.level).toBe("critical");
    expect(result.humanOverrideAllowed).toBe(true);
  });
});
