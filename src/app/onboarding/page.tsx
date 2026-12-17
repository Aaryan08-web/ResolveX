"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowRight, CheckCircle2, Globe2, Loader2, MapPin } from "lucide-react";
import { ResolveXLogo } from "@/components/brand";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";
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

      if (user.user_metadata?.onboarding_completed) {
        router.replace("/dashboard");
        return;
      }

      setFullName(String(user.user_metadata?.full_name || ""));
      const lang = user.user_metadata?.preferred_language;
      if (lang === "en" || lang === "hi" || lang === "mr") {
        setPreferredLanguage(lang);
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
    const { error: updateError } = await supabase.auth.updateUser({
      data: {
        full_name: fullName.trim(),
        preferred_language: preferredLanguage,
        locality: locality.trim() || null,
        onboarding_completed: true,
      },
    });

    if (updateError) {
      setSubmitting(false);
      setError(updateError.message);
      return;
    }

    // Best-effort sync to public.profiles if migration is applied
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (user) {
      await supabase
        .from("profiles")
        .update({
          full_name: fullName.trim(),
          preferred_language: preferredLanguage,
          locality: locality.trim() || null,
          onboarding_completed: true,
        })
        .eq("id", user.id);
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
            className="rounded-xl border border-red-200 dark:border-red-900/60 bg-red-50 dark:bg-red-950/30 p-3 text-xs text-[#DC2626] dark:text-red-300"
          >
            {error}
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
