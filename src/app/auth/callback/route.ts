import { NextResponse } from "next/server";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { isAuthorityRole, resolveUserRole } from "@/lib/permissions/roles";

export async function GET(request: Request) {
  const { searchParams, origin } = new URL(request.url);
  const code = searchParams.get("code");
  const nextParam = searchParams.get("next");

  // Only allow safe relative redirects to prevent open-redirect vulnerabilities
  const safeNext =
    nextParam && nextParam.startsWith("/") && !nextParam.startsWith("//")
      ? nextParam
      : null;

  const supabase = await createSupabaseServerClient();
  if (!supabase) {
    return NextResponse.redirect(`${origin}/login?error=supabase_unconfigured`);
  }

  if (code) {
    const { data, error } = await supabase.auth.exchangeCodeForSession(code);
    if (!error && data.user) {
      const role = resolveUserRole(data.user);
      let onboardingCompleted = false;

      if (!isAuthorityRole(role)) {
        const { data: profile } = await supabase
          .from("profiles")
          .select("onboarding_completed")
          .eq("id", data.user.id)
          .maybeSingle();
        onboardingCompleted = Boolean(profile?.onboarding_completed);
      }

      let defaultDestination = "/dashboard";
      if (isAuthorityRole(role)) {
        defaultDestination = "/authority/dashboard";
      } else if (!onboardingCompleted) {
        defaultDestination = "/onboarding";
      }

      const destination =
        safeNext && (!safeNext.startsWith("/authority") || isAuthorityRole(role))
          ? safeNext
          : defaultDestination;

      return NextResponse.redirect(`${origin}${destination}`);
    }
  }

  return NextResponse.redirect(`${origin}/login?error=auth_callback_failed`);
}
