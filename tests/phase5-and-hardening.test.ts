import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";

const MIGRATION_0003 = path.resolve(
  __dirname,
  "../supabase/migrations/0003_semantic_and_authority.sql"
);
const TEST_QUERIES = path.resolve(
  __dirname,
  "../evaluation/test_queries.json"
);
const ACTUAL_RESULTS = path.resolve(
  __dirname,
  "../evaluation/actual_results.json"
);

describe("Migration 0003 Privacy & Authority Hardening", () => {
  const sql = fs.readFileSync(MIGRATION_0003, "utf-8");

  it("never publishes raw private complaint description slices as incident titles", () => {
    expect(sql).not.toContain("left(trim(p_description), 90)");
    expect(sql).toContain("v_safe_incident_title");
  });

  it("prevents joining resolved or disputed incidents", () => {
    expect(sql).toContain("IF v_incident_status IN ('resolved', 'disputed')");
    expect(sql).toContain("Cannot join a resolved or disputed incident");
  });

  it("defines semantic matching and authority-only RPCs", () => {
    expect(sql).toContain("CREATE OR REPLACE FUNCTION public.save_complaint_embedding");
    expect(sql).toContain("CREATE OR REPLACE FUNCTION public.match_candidate_incidents");
    expect(sql).toContain("CREATE OR REPLACE FUNCTION public.authority_update_incident");
    expect(sql).toContain("CREATE OR REPLACE FUNCTION public.authority_record_resolution");
    expect(sql).toContain("IF v_actor_id IS NULL OR NOT public.is_authority()");
  });
});

describe("100+ Query Multilingual Evaluation Dataset & Results", () => {
  it("contains at least 100 labelled queries across English, Hindi, and Marathi", () => {
    const data = JSON.parse(fs.readFileSync(TEST_QUERIES, "utf-8"));
    expect(data.totalQueries).toBeGreaterThanOrEqual(100);
    const langs = new Set(data.queries.map((q: { languageCode: string }) => q.languageCode));
    expect(langs.has("en")).toBe(true);
    expect(langs.has("hi")).toBe(true);
    expect(langs.has("mr")).toBe(true);
  });

  it("records live measured Param 2 evaluation metrics", () => {
    const res = JSON.parse(fs.readFileSync(ACTUAL_RESULTS, "utf-8"));
    expect(res.status).toBe("measured_live");
    expect(res.totalQueries).toBeGreaterThanOrEqual(100);
    expect(res.departmentClassification.overallAccuracy).toBeGreaterThan(0.8);
    expect(res.crossLanguageRetrieval.recallAt3).toBe(1);
  });
});
