import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { sameLocality } from "../src/lib/intelligence/civic-matching";

describe("Phase 9 multilingual Hostel 12 locality matching", () => {
  it("matches IIT Bombay Hostel 12 across English, Hindi, Marathi, Gujarati, and Tamil", () => {
    const en = "Hostel 12, IIT Bombay, Mumbai";
    expect(sameLocality(en, "हॉस्टल 12, आईआईटी बॉम्बे, मुंबई")).toBe(true);
    expect(sameLocality(en, "होस्टेल 12, आयआयटी मुंबई")).toBe(true);
    expect(sameLocality(en, "હોસ્ટેલ 12, આઈઆઈટી બોમ્બે, મુંબઈ")).toBe(true);
    expect(sameLocality(en, "ஹாஸ்டல் 12, ஐஐடி பாம்பே, மும்பை")).toBe(true);
  });

  it("keeps distinct Mumbai localities separate", () => {
    expect(sameLocality("Hostel 12, IIT Bombay, Mumbai", "Dadar East, Mumbai")).toBe(false);
    expect(sameLocality("Andheri West, Mumbai", "Bandra West, Mumbai")).toBe(false);
  });
});

describe("Migration 0007 & Demo isolation invariants", () => {
  it("uses GROUP BY c.citizen_id in 0007 notifications and defines is_demo", () => {
    const sql = readFileSync(
      join(process.cwd(), "supabase", "migrations", "0007_phase9_consolidation_and_demo.sql"),
      "utf8"
    );
    expect(sql).toContain("ADD COLUMN IF NOT EXISTS is_demo boolean NOT NULL DEFAULT false");
    expect(sql).toContain("GROUP BY c.citizen_id");
    expect(sql).toContain("authority_update_incident");
    expect(sql).toContain("authority_record_resolution");
  });

  it("resets only is_demo = true rows without touching users or genuine complaints", () => {
    const resetSql = readFileSync(
      join(process.cwd(), "supabase", "demo", "reset_demo.sql"),
      "utf8"
    );
    expect(resetSql).toContain("WHERE is_demo = true");
    expect(resetSql).not.toMatch(/DELETE\s+FROM\s+public\.profiles/i);
    expect(resetSql).not.toMatch(/DELETE\s+FROM\s+auth\./i);
  });

  it("keeps IIT Bombay Hostel 12 out of seeded demo scenarios", () => {
    const seedScript = readFileSync(
      join(process.cwd(), "scripts", "seed-demo-data.mjs"),
      "utf8"
    );
    expect(seedScript).not.toMatch(/locality:\s*["'].*Hostel 12/i);
  });
});
