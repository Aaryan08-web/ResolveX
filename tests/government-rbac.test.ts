import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import {
  isAdminRole,
  isAuthorityRole,
  resolveUserDepartmentId,
  resolveUserRole,
} from "../src/lib/permissions/roles";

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

describe("Migration 0006 RBAC & cross-department invariants", () => {
  const migrationPath = join(
    process.cwd(),
    "supabase",
    "migrations",
    "0006_government_rbac_and_cross_connections.sql"
  );
  const sql = readFileSync(migrationPath, "utf8");

  it("defines department_officer and admin in profiles_role_check and helpers", () => {
    expect(sql).toContain("department_officer");
    expect(sql).toContain("public.is_admin()");
    expect(sql).toContain("public.officer_department_id()");
  });

  it("enables RLS on incident_department_links and defines coordination RPCs", () => {
    expect(sql).toContain(
      "ALTER TABLE public.incident_department_links ENABLE ROW LEVEL SECURITY"
    );
    expect(sql).toContain("public.authority_request_cross_department");
    expect(sql).toContain("public.get_officer_performance_summary");
  });
});
