import type { User } from "@supabase/supabase-js";

export type AppRole = "citizen" | "department_officer" | "authority" | "admin";

/**
 * Resolves user role strictly from server-controlled app_metadata.
 * Never trusts user_metadata so citizens cannot self-assign privileged roles.
 * Defaults to "citizen" for all new or unprivileged accounts.
 */
export function resolveUserRole(
  user: Pick<User, "app_metadata"> | null | undefined
): AppRole {
  const rawRole = user?.app_metadata?.role;
  if (
    rawRole === "department_officer" ||
    rawRole === "authority" ||
    rawRole === "admin"
  ) {
    return rawRole;
  }
  return "citizen";
}

export function resolveUserDepartmentId(
  user: Pick<User, "app_metadata"> | null | undefined
): string | null {
  const deptId = user?.app_metadata?.department_id;
  return typeof deptId === "string" && deptId.trim().length > 0
    ? deptId.trim()
    : null;
}

export function isAuthorityRole(role: AppRole): boolean {
  return (
    role === "department_officer" || role === "authority" || role === "admin"
  );
}

export function isAdminRole(role: AppRole): boolean {
  return role === "admin";
}
