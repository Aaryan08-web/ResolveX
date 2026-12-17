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
      const defaultDestination = isAuthorityRole(role)
        ? "/authority/dashboard"
        : "/dashboard";

      const destination =
        safeNext && (!safeNext.startsWith("/authority") || isAuthorityRole(role))
          ? safeNext
          : defaultDestination;

      return NextResponse.redirect(`${origin}${destination}`);
    }
  }

  return NextResponse.redirect(`${origin}/login?error=auth_callback_failed`);
}
