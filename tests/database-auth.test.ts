import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { evaluateRouteAccess } from "@/lib/permissions/route-guard";
import { buildCitizenProfileUpdate } from "@/lib/supabase/profile";

const MIGRATION_PATH = path.resolve(
  __dirname,
  "../supabase/migrations/0001_initial_schema.sql"
);

describe("Onboarding Enforcement & Persistence Guard", () => {
  it("redirects incomplete citizen accounts from protected routes to /onboarding", () => {
    for (const route of ["/dashboard", "/report", "/complaints", "/settings"]) {
      expect(
        evaluateRouteAccess({
          pathname: route,
          supabaseConfigured: true,
          isAuthenticated: true,
          role: "citizen",
          onboardingCompleted: false,
        })
      ).toEqual({ allowed: false, redirectTo: "/onboarding" });
    }
  });

  it("allows incomplete citizen accounts to access /onboarding", () => {
    expect(
      evaluateRouteAccess({
        pathname: "/onboarding",
        supabaseConfigured: true,
        isAuthenticated: true,
        role: "citizen",
        onboardingCompleted: false,
      })
    ).toEqual({ allowed: true });
  });

  it("allows completed citizen accounts into /dashboard and blocks /onboarding", () => {
    expect(
      evaluateRouteAccess({
        pathname: "/dashboard",
        supabaseConfigured: true,
        isAuthenticated: true,
        role: "citizen",
        onboardingCompleted: true,
      })
    ).toEqual({ allowed: true });

    expect(
      evaluateRouteAccess({
        pathname: "/onboarding",
        supabaseConfigured: true,
        isAuthenticated: true,
        role: "citizen",
        onboardingCompleted: true,
      })
    ).toEqual({ allowed: false, redirectTo: "/dashboard" });
  });

  it("whitelists citizen-editable profile fields and excludes role and department_id", () => {
    const payload = buildCitizenProfileUpdate({
      fullName: "  Aarav Deshmukh  ",
      preferredLanguage: "mr",
      locality: "  Powai, Mumbai ",
      onboardingCompleted: true,
    });

    expect(payload.full_name).toBe("Aarav Deshmukh");
    expect(payload.preferred_language).toBe("mr");
    expect(payload.locality).toBe("Powai, Mumbai");
    expect(payload.onboarding_completed).toBe(true);
    expect("role" in payload).toBe(false);
    expect("department_id" in payload).toBe(false);
  });
});

describe("Supabase SQL Migration Authorization & RLS Invariants", () => {
  const sql = fs.readFileSync(MIGRATION_PATH, "utf-8");

  it("enables Row Level Security on all core tables", () => {
    const tables = [
      "profiles",
      "departments",
      "incidents",
      "complaints",
      "complaint_embeddings",
      "incident_members",
      "community_confirmations",
      "resolutions",
      "resolution_embeddings",
      "resolution_verifications",
      "status_history",
      "notifications",
      "audit_logs",
    ];
    for (const table of tables) {
      expect(sql).toContain(`ALTER TABLE public.${table} ENABLE ROW LEVEL SECURITY;`);
    }
  });

  it("restricts profile updates to editable columns and protects role and department_id", () => {
    expect(sql).toContain("REVOKE UPDATE ON public.profiles FROM authenticated;");
    expect(sql).toContain(
      "GRANT UPDATE (full_name, preferred_language, locality, onboarding_completed, updated_at)"
    );
    expect(sql).toContain("enforce_profile_immutable_columns");
    expect(sql).toContain("AND department_id IS NOT DISTINCT FROM");
  });

  it("defines RLS policies for incident_members and status_history", () => {
    expect(sql).toContain('ON public.incident_members FOR SELECT');
    expect(sql).toContain('ON public.incident_members FOR INSERT');
    expect(sql).toContain('ON public.incident_members FOR UPDATE');
    expect(sql).toContain('ON public.status_history FOR SELECT');
    expect(sql).toContain('ON public.status_history FOR INSERT');
  });

  it("protects citizen_id in community_confirmations and exposes aggregate count RPC", () => {
    expect(sql).toContain("USING (auth.uid() = citizen_id OR public.is_authority())");
    expect(sql).toContain("public.get_incident_confirmation_count(target_incident_id uuid)");
  });

  it("includes an idempotent backfill for existing auth.users without profile rows", () => {
    expect(sql).toContain("FROM auth.users u");
    expect(sql).toContain("LEFT JOIN public.profiles p ON p.id = u.id");
    expect(sql).toContain("WHERE p.id IS NULL");
  });
});
