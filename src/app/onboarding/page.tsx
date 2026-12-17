"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  AlertCircle,
  ArrowRight,
  CheckCircle2,
  Globe2,
  Loader2,
  MapPin,
} from "lucide-react";
import { ResolveXLogo } from "@/components/brand";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";
import { buildCitizenProfileUpdate } from "@/lib/supabase/profile";
import { useLanguage, type Locale } from "@/components/shared/LanguageProvider";

export default function OnboardingPage() {
  const router = useRouter();
  const { setLocale } = useLanguage();
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [fullName, setFullName] = useState("");
  const [preferredLanguage, setPreferredLanguage] = useState<Locale>("en");
  const [locality, setLocality] = useState("");

  useEffect(() => {
    const checkUser = async () => {
      const supabase = createSupabaseBrowserClient();
      if (!supabase) {
        router.replace("/login?error=auth_unavailable");
        return;
      }

      const {
        data: { user },
      } = await supabase.auth.getUser();

      if (!user) {
        router.replace("/login");
        return;
      }

      // Check persisted profile first, falling back to user_metadata
      const { data: profile } = await supabase
        .from("profiles")
        .select("full_name, preferred_language, locality, onboarding_completed")
        .eq("id", user.id)
        .maybeSingle();

      if (profile?.onboarding_completed || user.user_metadata?.onboarding_completed) {
        router.replace("/dashboard");
        return;
      }

      setFullName(
        String(profile?.full_name || user.user_metadata?.full_name || "")
      );
      const lang =
        profile?.preferred_language || user.user_metadata?.preferred_language;
      if (lang === "en" || lang === "hi" || lang === "mr") {
        setPreferredLanguage(lang);
      }
      if (profile?.locality) {
        setLocality(String(profile.locality));
      }
      setLoading(false);
    };

    checkUser();
  }, [router]);

  const handleComplete = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (fullName.trim().length < 2) {
      setError("Please enter your full name (at least 2 characters).");
      return;
    }

    const supabase = createSupabaseBrowserClient();
    if (!supabase) {
      setError("Supabase is not configured.");
      return;
    }

    setSubmitting(true);

    const {
      data: { user },
      error: userError,
    } = await supabase.auth.getUser();

    if (userError || !user) {
      setSubmitting(false);
      setError("Unable to verify your session. Please sign in again.");
      return;
    }

    const profilePayload = buildCitizenProfileUpdate({
      fullName,
      preferredLanguage,
      locality,
      onboardingCompleted: true,
    });

    // Persist profile in public.profiles FIRST; do not mark onboarding complete if this fails.
    const { data: updatedProfile, error: profileError } = await supabase
      .from("profiles")
      .update(profilePayload)
      .eq("id", user.id)
      .select("id, onboarding_completed")
      .maybeSingle();

    if (profileError) {
      setSubmitting(false);
      setError(
        `Unable to save your profile: ${profileError.message}. Please ensure database migrations are applied and try again.`
      );
      return;
    }

    if (!updatedProfile || !updatedProfile.onboarding_completed) {
      setSubmitting(false);
      setError(
        "Profile record could not be confirmed in the database. Onboarding was not marked complete."
      );
      return;
    }

    // Only after profile persistence succeeds, sync user_metadata
    const { error: authUpdateError } = await supabase.auth.updateUser({
      data: {
        full_name: profilePayload.full_name,
        preferred_language: profilePayload.preferred_language,
        locality: profilePayload.locality,
        onboarding_completed: true,
      },
    });

    if (authUpdateError) {
      setSubmitting(false);
      setError(authUpdateError.message);
      return;
    }

    setLocale(preferredLanguage);
    router.push("/dashboard");
    router.refresh();
  };

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#F8FAFC] dark:bg-[#07111F]">
        <Loader2 className="h-6 w-6 animate-spin text-[#2563EB]" />
      </div>
    );
  }

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-[#F8FAFC] dark:bg-[#07111F] px-4 py-12">
      <div className="w-full max-w-lg rounded-2xl border border-[#E2E8F0] dark:border-[#1E324D] bg-white dark:bg-[#0F1D30] p-6 sm:p-8 shadow-sm space-y-6">
        <div className="flex items-center justify-between">
          <ResolveXLogo size="md" />
          <Badge variant="primary">First-Time Setup</Badge>
        </div>

        <div>
          <h1 className="text-2xl font-bold text-[#0B1F3A] dark:text-white">
            Welcome to ResolveX
          </h1>
          <p className="mt-1.5 text-sm text-[#475569] dark:text-slate-300">
            Confirm your language and locality preferences once so we can personalize your civic portal.
          </p>
        </div>

        {error && (
          <div
            role="alert"
            className="flex items-start gap-2.5 rounded-xl border border-red-200 dark:border-red-900/60 bg-red-50 dark:bg-red-950/30 p-3.5 text-xs text-[#DC2626] dark:text-red-300"
          >
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleComplete} className="space-y-4">
          <div className="space-y-1.5">
            <Label htmlFor="onb-name">Full Name</Label>
            <Input
              id="onb-name"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              placeholder="Aarav Deshmukh"
              required
            />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="onb-lang" className="inline-flex items-center gap-1.5">
              <Globe2 className="h-3.5 w-3.5 text-[#2563EB]" />
              <span>Preferred Language</span>
            </Label>
            <select
              id="onb-lang"
              value={preferredLanguage}
              onChange={(e) => setPreferredLanguage(e.target.value as Locale)}
              className="flex h-11 w-full rounded-lg border border-[#E2E8F0] dark:border-[#1E324D] bg-white dark:bg-[#0B1626] px-3.5 text-sm text-[#0F172A] dark:text-[#F8FAFC]"
            >
              <option value="en">English</option>
              <option value="hi">हिन्दी (Hindi)</option>
              <option value="mr">मराठी (Marathi)</option>
            </select>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="onb-locality" className="inline-flex items-center gap-1.5">
              <MapPin className="h-3.5 w-3.5 text-[#0D9488]" />
              <span>Primary Locality / Ward (Optional)</span>
            </Label>
            <Input
              id="onb-locality"
              value={locality}
              onChange={(e) => setLocality(e.target.value)}
              placeholder="e.g., Powai, Mumbai"
            />
          </div>

          <Button
            type="submit"
            variant="primary"
            size="lg"
            className="w-full"
            disabled={submitting}
          >
            {submitting ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <CheckCircle2 className="h-4 w-4" />
            )}
            <span>Complete Setup &amp; Continue</span>
            <ArrowRight className="h-4 w-4" />
          </Button>
        </form>
      </div>
    </div>
  );
}
