import { NextResponse, type NextRequest } from "next/server";
import { createServerClient } from "@supabase/ssr";
import { getSupabasePublishableKey, getSupabaseUrl } from "@/lib/supabase/config";
import { resolveUserRole } from "@/lib/permissions/roles";
import { evaluateRouteAccess } from "@/lib/permissions/route-guard";

export async function middleware(request: NextRequest) {
  const url = getSupabaseUrl();
  const key = getSupabasePublishableKey();
  const pathname = request.nextUrl.pathname;

  if (!url || !key) {
    const decision = evaluateRouteAccess({
      pathname,
      supabaseConfigured: false,
      isAuthenticated: false,
      role: "citizen",
    });

    if (!decision.allowed && decision.redirectTo) {
      return NextResponse.redirect(new URL(decision.redirectTo, request.url));
    }

    return NextResponse.next();
  }

  let response = NextResponse.next({
    request: {
      headers: request.headers,
    },
  });

  const supabase = createServerClient(url, key, {
    cookies: {
      getAll() {
        return request.cookies.getAll();
      },
      setAll(cookiesToSet) {
        cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value));
        response = NextResponse.next({
          request,
        });
        cookiesToSet.forEach(({ name, value, options }) =>
          response.cookies.set(name, value, options)
        );
      },
    },
  });

  const {
    data: { user },
  } = await supabase.auth.getUser();

  const role = resolveUserRole(user);
  const onboardingCompleted = Boolean(user?.user_metadata?.onboarding_completed);

  const decision = evaluateRouteAccess({
    pathname,
    supabaseConfigured: true,
    isAuthenticated: Boolean(user),
    role,
    onboardingCompleted,
  });

  if (!decision.allowed && decision.redirectTo) {
    return NextResponse.redirect(new URL(decision.redirectTo, request.url));
  }

  return response;
}

export const config = {
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico|brand/.*|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)",
  ],
};
