import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { shouldSuggestDuplicate } from "@/lib/intelligence/duplicate-detection";
import { getConnectedInfrastructureLinks } from "@/lib/intelligence/connected-problems";

const MIGRATION_0003 = path.resolve(
  __dirname,
  "../supabase/migrations/0003_semantic_and_authority.sql"
);
const MIGRATION_0004 = path.resolve(
  __dirname,
  "../supabase/migrations/0004_phase6_intelligence.sql"
);
const TEST_QUERIES = path.resolve(
  __dirname,
  "../evaluation/test_queries.json"
);
const ACTUAL_RESULTS = path.resolve(
  __dirname,
  "../evaluation/actual_results.json"
);

describe("Migration 0003 & 0004 Privacy, Ranking & Resolution Memory", () => {
  const sql0003 = fs.readFileSync(MIGRATION_0003, "utf-8");
  const sql0004 = fs.readFileSync(MIGRATION_0004, "utf-8");

  it("never publishes raw private complaint description slices as incident titles", () => {
    expect(sql0003).not.toContain("left(trim(p_description), 90)");
    expect(sql0003).toContain("v_safe_incident_title");
  });

  it("prevents joining resolved or disputed incidents", () => {
    expect(sql0003).toContain("IF v_incident_status IN ('resolved', 'disputed')");
  });

  it("ranks match_candidate_incidents globally by semantic_similarity DESC after best_per_incident", () => {
    expect(sql0004).toContain("WITH best_per_incident AS");
    expect(sql0004).toContain("ORDER BY semantic_similarity DESC");
    expect(sql0004).toContain("CREATE OR REPLACE FUNCTION public.save_resolution_embedding");
    expect(sql0004).toContain("CREATE OR REPLACE FUNCTION public.match_similar_resolutions");
  });
});

describe("Phase 6 Civic Intelligence Helpers", () => {
  it("uses explicit localityMatch and marks distanceUnknown when coordinates are unavailable", () => {
    const res = shouldSuggestDuplicate({
      semanticSimilarity: 0.91,
      distanceMeters: null,
      localityMatch: true,
      timeDifferenceHours: 6,
      sameCategory: true,
      incidentStatus: "open",
    });
    expect(res.suggest).toBe(true);
    expect(res.distanceUnknown).toBe(true);
    expect(res.reasons).toContain("Matching locality (exact distance unavailable)");
  });

  it("provides cross-department investigation hints without claiming causation", () => {
    const links = getConnectedInfrastructureLinks("Drainage and Sewage");
    expect(links.length).toBeGreaterThan(0);
    expect(links.some((l) => l.relatedDepartment === "Roads and Infrastructure")).toBe(true);
  });
});

describe("108-Query Evaluation Transparency", () => {
  it("stores all 108 individual predictions and 24 duplicate pair results", () => {
    const queries = JSON.parse(fs.readFileSync(TEST_QUERIES, "utf-8"));
    const results = JSON.parse(fs.readFileSync(ACTUAL_RESULTS, "utf-8"));

    expect(queries.totalQueries).toBe(108);
    expect(results.status).toBe("measured_live");
    expect(results.individualPredictions).toHaveLength(108);
    expect(results.duplicatePairResults).toHaveLength(24);
  });
});
