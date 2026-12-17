import { describe, expect, it } from "vitest";
import { isAuthorityRole, resolveUserRole } from "@/lib/permissions/roles";
import { evaluateRouteAccess } from "@/lib/permissions/route-guard";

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

describe("Route Guard & Auth Bypass Prevention", () => {
  it("keeps public landing and demo routes accessible even when Supabase is unconfigured", () => {
    expect(
      evaluateRouteAccess({
        pathname: "/",
        supabaseConfigured: false,
        isAuthenticated: false,
        role: "citizen",
      })
    ).toEqual({ allowed: true });

    expect(
      evaluateRouteAccess({
        pathname: "/demo",
        supabaseConfigured: false,
        isAuthenticated: false,
        role: "citizen",
      })
    ).toEqual({ allowed: true });
  });

  it("blocks private citizen and authority routes when Supabase is unconfigured", () => {
    expect(
      evaluateRouteAccess({
        pathname: "/dashboard",
        supabaseConfigured: false,
        isAuthenticated: false,
        role: "citizen",
      })
    ).toEqual({ allowed: false, redirectTo: "/login?error=auth_unavailable" });

    expect(
      evaluateRouteAccess({
        pathname: "/authority/dashboard",
        supabaseConfigured: false,
        isAuthenticated: false,
        role: "citizen",
      })
    ).toEqual({
      allowed: false,
      redirectTo: "/authority/login?error=auth_unavailable",
    });
  });

  it("prevents citizen accounts from accessing authority routes", () => {
    expect(
      evaluateRouteAccess({
        pathname: "/authority/incidents",
        supabaseConfigured: true,
        isAuthenticated: true,
        role: "citizen",
      })
    ).toEqual({ allowed: false, redirectTo: "/dashboard" });
  });

  it("prevents repeated onboarding for users who already completed onboarding", () => {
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
});
