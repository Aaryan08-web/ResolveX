import { describe, expect, it } from "vitest";
import { isAuthorityRole, resolveUserRole } from "@/lib/permissions/roles";

describe("Role-Based Access Control (RBAC)", () => {
  it("defaults to citizen when user or app_metadata is absent", () => {
    expect(resolveUserRole(null)).toBe("citizen");
    expect(resolveUserRole({ app_metadata: {} })).toBe("citizen");
  });

  it("never grants authority privileges from arbitrary or unknown metadata", () => {
    expect(resolveUserRole({ app_metadata: { role: "superuser" } })).toBe("citizen");
    expect(isAuthorityRole("citizen")).toBe(false);
  });

  it("recognizes server-provisioned authority and admin roles", () => {
    expect(resolveUserRole({ app_metadata: { role: "authority" } })).toBe("authority");
    expect(resolveUserRole({ app_metadata: { role: "admin" } })).toBe("admin");
    expect(isAuthorityRole("authority")).toBe(true);
    expect(isAuthorityRole("admin")).toBe(true);
  });
});
