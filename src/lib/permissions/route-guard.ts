import { isAuthorityRole, type AppRole } from "./roles";

export const PRIVATE_CITIZEN_PREFIXES = [
  "/dashboard",
  "/report",
  "/complaints",
  "/nearby",
  "/community",
  "/track",
  "/resolutions",
  "/knowledge",
  "/notifications",
  "/profile",
  "/settings",
  "/onboarding",
] as const;

export function isPrivateCitizenRoute(pathname: string): boolean {
  return PRIVATE_CITIZEN_PREFIXES.some(
    (prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`)
  );
}

export function isPrivateAuthorityRoute(pathname: string): boolean {
  if (
    pathname === "/authority/login" ||
    pathname === "/authority/demo" ||
    pathname.startsWith("/authority/demo/")
  ) {
    return false;
  }
  return pathname.startsWith("/authority");
}

export interface RouteDecision {
  allowed: boolean;
  redirectTo?: string;
}

/**
 * Pure deterministic route guard.
 * - Never allows access to private citizen or authority routes when Supabase is unconfigured.
 * - Keeps public landing, demo, legal, and auth pages accessible.
 * - Enforces role separation between citizen and authority portals.
 * - Enforces first-time onboarding for incomplete citizen accounts and prevents repeated onboarding.
 */
export function evaluateRouteAccess(params: {
  pathname: string;
  supabaseConfigured: boolean;
  isAuthenticated: boolean;
  role: AppRole;
  onboardingCompleted?: boolean;
}): RouteDecision {
  const {
    pathname,
    supabaseConfigured,
    isAuthenticated,
    role,
    onboardingCompleted = false,
  } = params;

  const isCitizenPrivate = isPrivateCitizenRoute(pathname);
  const isAuthorityPrivate = isPrivateAuthorityRoute(pathname);

  if (!isCitizenPrivate && !isAuthorityPrivate) {
    return { allowed: true };
  }

  // Prevent auth bypass when Supabase config is missing
  if (!supabaseConfigured) {
    return {
      allowed: false,
      redirectTo: isAuthorityPrivate
        ? "/authority/login?error=auth_unavailable"
        : "/login?error=auth_unavailable",
    };
  }

  if (!isAuthenticated) {
    return {
      allowed: false,
      redirectTo: isAuthorityPrivate ? "/authority/login" : "/login",
    };
  }

  if (isAuthorityPrivate && !isAuthorityRole(role)) {
    return {
      allowed: false,
      redirectTo: "/dashboard",
    };
  }

  // Enforce onboarding for incomplete citizen accounts accessing protected citizen routes
  if (
    isCitizenPrivate &&
    !isAuthorityRole(role) &&
    !onboardingCompleted &&
    pathname !== "/onboarding"
  ) {
    return {
      allowed: false,
      redirectTo: "/onboarding",
    };
  }

  // Prevent repeated onboarding for users who already completed it
  if (pathname === "/onboarding" && onboardingCompleted) {
    return {
      allowed: false,
      redirectTo: isAuthorityRole(role) ? "/authority/dashboard" : "/dashboard",
    };
  }

  return { allowed: true };
}
