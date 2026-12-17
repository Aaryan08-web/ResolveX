"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  AlertCircle,
  ArrowRight,
  CheckCircle2,
  Eye,
  EyeOff,
  Loader2,
  ShieldAlert,
} from "lucide-react";
import {
  forgotPasswordSchema,
  loginSchema,
  signupSchema,
  type ForgotPasswordValues,
  type LoginValues,
  type SignupValues,
} from "@/lib/validations/auth";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";
import { isAuthorityRole, resolveUserRole } from "@/lib/permissions/roles";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";

type AuthMode = "login" | "signup" | "forgot-password" | "authority-login";

export function AuthFormShell({ mode }: { mode: AuthMode }) {
  const router = useRouter();
  const [showPassword, setShowPassword] = useState(false);
  const [statusError, setStatusError] = useState<string | null>(null);
  const [statusSuccess, setStatusSuccess] = useState<string | null>(null);
  const [oauthLoading, setOauthLoading] = useState(false);
  const supabaseReady = isSupabaseConfigured();

  const isLogin = mode === "login" || mode === "authority-login";
  const isSignup = mode === "signup";
  const isForgot = mode === "forgot-password";

  const loginForm = useForm<LoginValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: "", password: "" },
  });

  const signupForm = useForm<SignupValues>({
    resolver: zodResolver(signupSchema),
    defaultValues: {
      fullName: "",
      email: "",
      preferredLanguage: "en",
      password: "",
      confirmPassword: "",
    },
  });

  const forgotForm = useForm<ForgotPasswordValues>({
    resolver: zodResolver(forgotPasswordSchema),
    defaultValues: { email: "" },
  });

  const handleLoginSubmit = async (values: LoginValues) => {
    setStatusError(null);
    setStatusSuccess(null);
    const supabase = createSupabaseBrowserClient();
    if (!supabase) {
      setStatusError(
        "Authentication is awaiting Supabase configuration. You can explore the standalone demo without signing in."
      );
      return;
    }

    const { data, error } = await supabase.auth.signInWithPassword({
      email: values.email,
      password: values.password,
    });

    if (error) {
      setStatusError(error.message);
      return;
    }

    const role = resolveUserRole(data.user);
    if (mode === "authority-login") {
      if (!isAuthorityRole(role)) {
        await supabase.auth.signOut();
        setStatusError(
          "This account does not have provisioned authority privileges. Citizen accounts cannot access the Authority Portal."
        );
        return;
      }
      router.push("/authority/dashboard");
      router.refresh();
      return;
    }

    if (isAuthorityRole(role)) {
      router.push("/authority/dashboard");
    } else if (data.user) {
      const { data: profile } = await supabase
        .from("profiles")
        .select("onboarding_completed")
        .eq("id", data.user.id)
        .maybeSingle();
      router.push(profile?.onboarding_completed ? "/dashboard" : "/onboarding");
    } else {
      router.push("/dashboard");
    }
    router.refresh();
  };

  const handleSignupSubmit = async (values: SignupValues) => {
    setStatusError(null);
    setStatusSuccess(null);
    const supabase = createSupabaseBrowserClient();
    if (!supabase) {
      setStatusError("Authentication is awaiting Supabase configuration.");
      return;
    }

    // Citizens receive citizen privileges only; never pass privileged role fields.
    const { data, error } = await supabase.auth.signUp({
      email: values.email,
      password: values.password,
      options: {
        emailRedirectTo: `${window.location.origin}/auth/callback`,
        data: {
          full_name: values.fullName,
          preferred_language: values.preferredLanguage,
        },
      },
    });

    if (error) {
      setStatusError(error.message);
      return;
    }

    if (data.session) {
      router.push("/dashboard");
      router.refresh();
      return;
    }

    setStatusSuccess(
      "Account created. Please check your email to verify your address before signing in."
    );
  };

  const handleForgotSubmit = async (values: ForgotPasswordValues) => {
    setStatusError(null);
    setStatusSuccess(null);
    const supabase = createSupabaseBrowserClient();
    if (!supabase) {
      setStatusError("Authentication is awaiting Supabase configuration.");
      return;
    }

    const { error } = await supabase.auth.resetPasswordForEmail(values.email, {
      redirectTo: `${window.location.origin}/auth/callback?next=/reset-password`,
    });

    if (error) {
      setStatusError(error.message);
      return;
    }

    setStatusSuccess(
      "If an account exists for that email, a password reset link has been sent."
    );
  };

  const handleGoogleOAuth = async () => {
    setStatusError(null);
    setStatusSuccess(null);
    const supabase = createSupabaseBrowserClient();
    if (!supabase) {
      setStatusError("Google OAuth is awaiting Supabase configuration.");
      return;
    }

    setOauthLoading(true);
    const { error } = await supabase.auth.signInWithOAuth({
      provider: "google",
      options: {
        redirectTo: `${window.location.origin}/auth/callback`,
      },
    });

    if (error) {
      setOauthLoading(false);
      setStatusError(error.message);
    }
  };

  const titleMap: Record<AuthMode, string> = {
    login: "Citizen sign in",
    signup: "Create your citizen account",
    "forgot-password": "Reset your password",
    "authority-login": "Government admin sign in",
  };

  const subtitleMap: Record<AuthMode, string> = {
    login: "Track your civic reports and community confirmations.",
    signup: "Report issues in English, Hindi, or Marathi.",
    "forgot-password": "Enter your registered email to receive reset instructions.",
    "authority-login":
      "For verified municipal department officers and administrators only.",
  };

  return (
    <div className="space-y-6">
      <div>
        {mode === "authority-login" && (
          <Badge variant="saffron" className="mb-3">
            <ShieldAlert className="h-3.5 w-3.5" />
            <span>Provisioned Accounts Only</span>
          </Badge>
        )}
        <h2 className="text-2xl font-bold tracking-tight text-[#0B1F3A] dark:text-white">
          {titleMap[mode]}
        </h2>
        <p className="mt-1.5 text-sm text-[#475569] dark:text-slate-300">
          {subtitleMap[mode]}
        </p>
      </div>

      {isLogin && (
        <nav aria-label="Choose portal" className="flex gap-1 rounded-xl bg-slate-100 p-1 text-sm font-semibold dark:bg-slate-800">
          {([["/login", "Citizen"], ["/authority/login", "Government admin"]] as const).map(([href, label]) => {
            const active = (href === "/login") === (mode === "login");
            return <Link key={href} href={href} aria-current={active ? "page" : undefined}
              className={`flex-1 rounded-lg px-2 py-3 text-center ${active ? "bg-[#2563EB] text-white" : "text-slate-700 dark:text-slate-200"}`}>{label}</Link>;
          })}
        </nav>
      )}
      {!supabaseReady && (
        <div
          role="status"
          className="rounded-xl border border-amber-200 dark:border-amber-800/60 bg-amber-50/80 dark:bg-amber-950/30 p-3.5 text-xs text-amber-900 dark:text-amber-200"
        >
          <p className="font-semibold">Supabase Authentication Awaiting Configuration</p>
          <p className="mt-1 leading-relaxed">
            Configure <code className="font-mono">NEXT_PUBLIC_SUPABASE_URL</code> and{" "}
            <code className="font-mono">NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY</code> to enable live sign-in.{" "}
            <Link href="/demo" className="font-semibold underline">
              Explore the standalone demo
            </Link>{" "}
            without signing in.
          </p>
        </div>
      )}

      {statusError && (
        <div
          role="alert"
          className="flex items-start gap-2.5 rounded-xl border border-red-200 dark:border-red-900/60 bg-red-50 dark:bg-red-950/30 p-3.5 text-xs text-[#DC2626] dark:text-red-300"
        >
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
          <span>{statusError}</span>
        </div>
      )}

      {statusSuccess && (
        <div
          role="status"
          className="flex items-start gap-2.5 rounded-xl border border-emerald-200 dark:border-emerald-900/60 bg-emerald-50 dark:bg-emerald-950/30 p-3.5 text-xs text-[#059669] dark:text-emerald-300"
        >
          <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
          <span>{statusSuccess}</span>
        </div>
      )}

      {isLogin && (
        <form
          onSubmit={loginForm.handleSubmit(handleLoginSubmit)}
          className="space-y-4"
          noValidate
        >
          <div className="space-y-1.5">
            <Label htmlFor="email">Email address</Label>
            <Input
              id="email"
              type="email"
              autoComplete="email"
              placeholder="citizen@example.com"
              {...loginForm.register("email")}
            />
            {loginForm.formState.errors.email && (
              <p className="text-xs text-[#DC2626]">
                {loginForm.formState.errors.email.message}
              </p>
            )}
          </div>

          <div className="space-y-1.5">
            <div className="flex items-center justify-between">
              <Label htmlFor="password">Password</Label>
              <Link
                href="/forgot-password"
                className="text-xs font-medium text-[#2563EB] hover:underline"
              >
                Forgot password?
              </Link>
            </div>
            <div className="relative">
              <Input
                id="password"
                type={showPassword ? "text" : "password"}
                autoComplete="current-password"
                placeholder="••••••••"
                className="pr-10"
                {...loginForm.register("password")}
              />
              <button
                type="button"
                onClick={() => setShowPassword((p) => !p)}
                aria-label={showPassword ? "Hide password" : "Show password"}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 cursor-pointer"
              >
                {showPassword ? (
                  <EyeOff className="h-4 w-4" />
                ) : (
                  <Eye className="h-4 w-4" />
                )}
              </button>
            </div>
            {loginForm.formState.errors.password && (
              <p className="text-xs text-[#DC2626]">
                {loginForm.formState.errors.password.message}
              </p>
            )}
          </div>

          <Button
            type="submit"
            variant={mode === "authority-login" ? "navy" : "primary"}
            size="lg"
            className="w-full"
            disabled={loginForm.formState.isSubmitting}
          >
            {loginForm.formState.isSubmitting && (
              <Loader2 className="h-4 w-4 animate-spin" />
            )}
            <span>{mode === "authority-login" ? "Sign In to Authority Portal" : "Sign In"}</span>
            <ArrowRight className="h-4 w-4" />
          </Button>
        </form>
      )}

      {isSignup && (
        <form
          onSubmit={signupForm.handleSubmit(handleSignupSubmit)}
          className="space-y-4"
          noValidate
        >
          <div className="space-y-1.5">
            <Label htmlFor="fullName">Full name</Label>
            <Input
              id="fullName"
              type="text"
              autoComplete="name"
              placeholder="Aarav Deshmukh"
              {...signupForm.register("fullName")}
            />
            {signupForm.formState.errors.fullName && (
              <p className="text-xs text-[#DC2626]">
                {signupForm.formState.errors.fullName.message}
              </p>
            )}
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="signup-email">Email address</Label>
            <Input
              id="signup-email"
              type="email"
              autoComplete="email"
              placeholder="citizen@example.com"
              {...signupForm.register("email")}
            />
            {signupForm.formState.errors.email && (
              <p className="text-xs text-[#DC2626]">
                {signupForm.formState.errors.email.message}
              </p>
            )}
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="preferredLanguage">Preferred language</Label>
            <select
              id="preferredLanguage"
              className="flex h-11 w-full rounded-lg border border-[#E2E8F0] dark:border-[#1E324D] bg-white dark:bg-[#0B1626] px-3.5 text-sm text-[#0F172A] dark:text-[#F8FAFC]"
              {...signupForm.register("preferredLanguage")}
            >
              <option value="en">English</option>
              <option value="hi">हिन्दी (Hindi)</option>
              <option value="mr">मराठी (Marathi)</option>
            </select>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label htmlFor="signup-password">Password</Label>
              <Input
                id="signup-password"
                type={showPassword ? "text" : "password"}
                autoComplete="new-password"
                placeholder="Min 8 characters"
                {...signupForm.register("password")}
              />
              {signupForm.formState.errors.password && (
                <p className="text-xs text-[#DC2626]">
                  {signupForm.formState.errors.password.message}
                </p>
              )}
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="confirmPassword">Confirm password</Label>
              <Input
                id="confirmPassword"
                type={showPassword ? "text" : "password"}
                autoComplete="new-password"
                placeholder="Repeat password"
                {...signupForm.register("confirmPassword")}
              />
              {signupForm.formState.errors.confirmPassword && (
                <p className="text-xs text-[#DC2626]">
                  {signupForm.formState.errors.confirmPassword.message}
                </p>
              )}
            </div>
          </div>

          <Button
            type="submit"
            variant="primary"
            size="lg"
            className="w-full"
            disabled={signupForm.formState.isSubmitting}
          >
            {signupForm.formState.isSubmitting && (
              <Loader2 className="h-4 w-4 animate-spin" />
            )}
            <span>Create Citizen Account</span>
            <ArrowRight className="h-4 w-4" />
          </Button>
        </form>
      )}

      {isForgot && (
        <form
          onSubmit={forgotForm.handleSubmit(handleForgotSubmit)}
          className="space-y-4"
          noValidate
        >
          <div className="space-y-1.5">
            <Label htmlFor="forgot-email">Registered email address</Label>
            <Input
              id="forgot-email"
              type="email"
              autoComplete="email"
              placeholder="citizen@example.com"
              {...forgotForm.register("email")}
            />
            {forgotForm.formState.errors.email && (
              <p className="text-xs text-[#DC2626]">
                {forgotForm.formState.errors.email.message}
              </p>
            )}
          </div>

          <Button
            type="submit"
            variant="primary"
            size="lg"
            className="w-full"
            disabled={forgotForm.formState.isSubmitting}
          >
            {forgotForm.formState.isSubmitting && (
              <Loader2 className="h-4 w-4 animate-spin" />
            )}
            <span>Send Reset Link</span>
            <ArrowRight className="h-4 w-4" />
          </Button>
        </form>
      )}

      {mode !== "authority-login" && !isForgot && (
        <>
          <div className="relative flex items-center py-1">
            <div className="flex-grow border-t border-[#E2E8F0] dark:border-[#1E324D]" />
            <span className="mx-3 shrink text-xs text-[#64748B]">or</span>
            <div className="flex-grow border-t border-[#E2E8F0] dark:border-[#1E324D]" />
          </div>

          <Button
            type="button"
            variant="outline"
            size="lg"
            className="w-full"
            disabled={oauthLoading}
            onClick={handleGoogleOAuth}
          >
            {oauthLoading && <Loader2 className="h-4 w-4 animate-spin" />}
            <span>Continue with Google</span>
          </Button>
        </>
      )}

      {mode === "authority-login" && (
        <div className="rounded-xl border border-teal-200 dark:border-teal-900/60 bg-teal-50/70 dark:bg-teal-950/30 p-4 space-y-2.5">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-bold uppercase tracking-wider text-[#0D9488] dark:text-teal-300">
              Judge &amp; Reviewer Access
            </span>
            <Badge variant="demo">No Sign-In Required</Badge>
          </div>
          <p className="text-xs text-[#475569] dark:text-slate-300">
            Explore consolidated multilingual incidents, priority queues, cross-department coordination, and resolution memory using isolated Mumbai demo data.
          </p>
          <Link href="/authority/demo" className="block">
            <Button type="button" variant="secondary" size="lg" className="w-full">
              <span>Explore Government Demo</span>
              <ArrowRight className="h-4 w-4" />
            </Button>
          </Link>
        </div>
      )}

      <div className="flex flex-wrap items-center justify-between gap-2 pt-2 text-xs text-[#475569] dark:text-slate-400">
        {mode === "login" && (
          <>
            <span>
              New to ResolveX?{" "}
              <Link href="/signup" className="font-semibold text-[#2563EB] hover:underline">
                Create an account
              </Link>
            </span>

          </>
        )}
        {mode === "signup" && (
          <span>
            Already have an account?{" "}
            <Link href="/login" className="font-semibold text-[#2563EB] hover:underline">
              Sign in
            </Link>
          </span>
        )}
        {mode === "forgot-password" && (
          <span>
            Remembered your password?{" "}
            <Link href="/login" className="font-semibold text-[#2563EB] hover:underline">
              Back to Sign In
            </Link>
          </span>
        )}
        {mode === "authority-login" && (
          <span>
            Citizen account?{" "}
            <Link href="/login" className="font-semibold text-[#2563EB] hover:underline">
              Citizen Sign In
            </Link>
          </span>
        )}
      </div>
    </div>
  );
}
