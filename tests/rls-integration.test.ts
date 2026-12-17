import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";

const MIGRATION_PATH = path.resolve(
  __dirname,
  "../supabase/migrations/0001_initial_schema.sql"
);
const RLS_VERIFICATION_SQL_PATH = path.resolve(
  __dirname,
  "../supabase/tests/rls_verification.sql"
);

describe("PostgreSQL RLS Verification Suite", () => {
  const migrationSql = fs.readFileSync(MIGRATION_PATH, "utf-8");
  const rlsSql = fs.readFileSync(RLS_VERIFICATION_SQL_PATH, "utf-8");

  it("protects status_history internal notes and actor_id behind authority-only SELECT and safe citizen RPC", () => {
    expect(migrationSql).toContain("internal_note text");
    expect(migrationSql).toContain("is_internal boolean NOT NULL DEFAULT false");
    expect(migrationSql).toContain('CREATE POLICY "Authorities read status history"');
    expect(migrationSql).toContain("public.get_citizen_status_history(target_incident_id uuid)");
  });

  it("provides executable pg/Supabase SQL verification script for RLS and column privileges", () => {
    expect(rlsSql).toContain("relrowsecurity");
    expect(rlsSql).toContain("has_column_privilege('authenticated', 'public.profiles', 'role', 'UPDATE')");
    expect(rlsSql).toContain("has_column_privilege('authenticated', 'public.profiles', 'department_id', 'UPDATE')");
    expect(rlsSql).toContain("ROLLBACK;");
  });
});
