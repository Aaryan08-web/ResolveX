import type { User } from "@supabase/supabase-js";

export type AppRole = "citizen" | "authority" | "admin";

/**
 * Resolves user role strictly from server-controlled app_metadata.
 * Never trusts user_metadata so citizens cannot self-assign authority or admin roles.
 * Defaults to "citizen" for all new or unprivileged accounts.
 */
export function resolveUserRole(user: Pick<User, "app_metadata"> | null | undefined): AppRole {
  const rawRole = user?.app_metadata?.role;
  if (rawRole === "authority" || rawRole === "admin") {
    return rawRole;
  }
  return "citizen";
}

export function isAuthorityRole(role: AppRole): boolean {
  return role === "authority" || role === "admin";
}
