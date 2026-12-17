import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import {
  isAdminRole,
  isAuthorityRole,
  resolveUserDepartmentId,
  resolveUserRole,
} from "../src/lib/permissions/roles";
import { validateJoinIncidentEligibility } from "../src/lib/intelligence/civic-matching";
import { evaluateRouteAccess } from "../src/lib/permissions/route-guard";

describe("Government RBAC role resolution", () => {
  it("defaults to citizen when user or app_metadata is missing", () => {
    expect(resolveUserRole(null)).toBe("citizen");
    expect(resolveUserRole(undefined)).toBe("citizen");
    expect(resolveUserRole({ app_metadata: {} })).toBe("citizen");
    expect(isAuthorityRole("citizen")).toBe(false);
    expect(isAdminRole("citizen")).toBe(false);
  });

  it("recognizes department_officer and scopes department_id from app_metadata", () => {
    const user = {
      app_metadata: {
        role: "department_officer",
        department_id: "11111111-2222-3333-4444-555555555555",
      },
    };
    const role = resolveUserRole(user);
    expect(role).toBe("department_officer");
    expect(isAuthorityRole(role)).toBe(true);
    expect(isAdminRole(role)).toBe(false);
    expect(resolveUserDepartmentId(user)).toBe(
      "11111111-2222-3333-4444-555555555555"
    );
  });

  it("recognizes admin and legacy authority roles", () => {
    expect(resolveUserRole({ app_metadata: { role: "admin" } })).toBe("admin");
    expect(isAuthorityRole("admin")).toBe(true);
    expect(isAdminRole("admin")).toBe(true);

    expect(resolveUserRole({ app_metadata: { role: "authority" } })).toBe(
      "authority"
    );
    expect(isAuthorityRole("authority")).toBe(true);
    expect(isAdminRole("authority")).toBe(false);
  });

  it("ignores non-string or blank department_id values", () => {
    expect(
      resolveUserDepartmentId({ app_metadata: { department_id: "" } })
    ).toBeNull();
    expect(
      resolveUserDepartmentId({ app_metadata: { department_id: 123 } })
    ).toBeNull();
  });
});

describe("Migration 0006 RBAC, isolation & cross-department invariants", () => {
  const migrationPath = join(
    process.cwd(),
    "supabase",
    "migrations",
    "0006_government_rbac_and_cross_connections.sql"
  );
  const sql = readFileSync(migrationPath, "utf8");

  it("denies department officers without an assigned department by default", () => {
    expect(sql).not.toContain("officer_department_id() IS NULL");
    expect(sql).not.toContain("v_officer_dept IS NULL\n");
    expect(sql).toContain("public.officer_department_id() IS NOT NULL");
    expect(sql).toContain("CREATE OR REPLACE FUNCTION public.can_access_incident");
  });

  it("restricts cross-department link mutations to admins and blocks self-assignment", () => {
    expect(sql).toContain('CREATE POLICY "Admins manage cross-department links"');
    expect(sql).toContain("p_target_department_id = v_officer_dept");
    expect(sql).toContain("Only the primary department officer or an admin can request cross-department assistance");
  });

  it("scopes status_history, resolutions, attachments, embeddings, and profiles", () => {
    expect(sql).toContain("public.authority_record_resolution");
    expect(sql).toContain("Scoped authorities read status history");
    expect(sql).toContain("Scoped authorities manage resolutions");
    expect(sql).toContain("Citizens read own attachments or scoped authority reads");
    expect(sql).toContain("Scoped authorities read complaint embeddings");
    expect(sql).toContain("Admins read audit logs");
  });

  it("enforces 7-day window and proximity in submit_citizen_complaint", () => {
    expect(sql).toContain("outside the 7-day duplicate joining window");
    expect(sql).toContain("outside geographic proximity for duplicate joining");
  });
});

describe("Server-side duplicate eligibility revalidation", () => {
  const now = Date.parse("2026-12-17T12:00:00Z");

  it("allows valid open incident within 7 days and matching locality/coordinates", () => {
    const res = validateJoinIncidentEligibility(
      {
        id: "inc-1",
        status: "open",
        locality: "Powai, Mumbai",
        created_at: "2026-12-15T12:00:00Z",
        approx_lat: 19.12,
        approx_lng: 72.91,
      },
      { locality: "पवई, मुंबई", privateLat: 19.121, privateLng: 72.912 },
      now
    );
    expect(res).toEqual({ eligible: true });
  });

  it("rejects resolved, disputed, expired (>7d), or distant incidents", () => {
    expect(
      validateJoinIncidentEligibility(
        {
          id: "inc-1",
          status: "resolved",
          locality: "Powai",
          created_at: "2026-12-16T12:00:00Z",
          approx_lat: null,
          approx_lng: null,
        },
        { locality: "Powai", privateLat: null, privateLng: null },
        now
      ).eligible
    ).toBe(false);

    expect(
      validateJoinIncidentEligibility(
        {
          id: "inc-1",
          status: "open",
          locality: "Powai",
          created_at: "2026-12-01T12:00:00Z",
          approx_lat: null,
          approx_lng: null,
        },
        { locality: "Powai", privateLat: null, privateLng: null },
        now
      ).eligible
    ).toBe(false);

    expect(
      validateJoinIncidentEligibility(
        {
          id: "inc-1",
          status: "open",
          locality: "Powai",
          created_at: "2026-12-16T12:00:00Z",
          approx_lat: 19.12,
          approx_lng: 72.91,
        },
        { locality: "Dadar", privateLat: 19.017, privateLng: 72.842 },
        now
      ).eligible
    ).toBe(false);
  });
});

describe("Government Demo route access isolation", () => {
  it("allows unauthenticated access to /authority/demo while protecting /authority/dashboard", () => {
    expect(
      evaluateRouteAccess({
        pathname: "/authority/demo",
        supabaseConfigured: true,
        isAuthenticated: false,
        role: "citizen",
      })
    ).toEqual({ allowed: true });

    expect(
      evaluateRouteAccess({
        pathname: "/authority/dashboard",
        supabaseConfigured: true,
        isAuthenticated: false,
        role: "citizen",
      })
    ).toEqual({ allowed: false, redirectTo: "/authority/login" });
  });
});
