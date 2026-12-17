"use client";

import { useEffect, useState } from "react";
import { CheckCircle2, Loader2, Save } from "lucide-react";
import { DashboardShell } from "@/components/dashboard/DashboardShell";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";
import { useLanguage, type Locale } from "@/components/shared/LanguageProvider";

export default function ProfilePage() {
  const { setLocale } = useLanguage();
  const [email, setEmail] = useState("");
  const [avatarUrl, setAvatarUrl] = useState<string | null>(null);
  const [fullName, setFullName] = useState("");
  const [preferredLanguage, setPreferredLanguage] = useState<Locale>("en");
  const [city, setCity] = useState("");
  const [locality, setLocality] = useState("");
  const [ward, setWard] = useState("");
  const [saving, setSaving] = useState(false);
  const [savedMsg, setSavedMsg] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    const loadProfile = async () => {
      const supabase = createSupabaseBrowserClient();
      if (!supabase) return;
      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (!user) return;

      setEmail(user.email ?? "");
      const av = user.user_metadata?.avatar_url || user.user_metadata?.picture;
      if (typeof av === "string") setAvatarUrl(av);

      const { data: profile } = await supabase
        .from("profiles")
        .select("full_name, preferred_language, city, locality, ward")
        .eq("id", user.id)
        .maybeSingle();

      if (profile) {
        setFullName(String(profile.full_name || ""));
        const lang = profile.preferred_language;
        if (lang === "en" || lang === "hi" || lang === "mr") {
          setPreferredLanguage(lang);
        }
        setCity(String(profile.city || ""));
        setLocality(String(profile.locality || ""));
        setWard(String(profile.ward || ""));
      }
    };
    loadProfile();
  }, []);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setSavedMsg(null);
    setErrorMsg(null);

    const supabase = createSupabaseBrowserClient();
    if (!supabase) {
      setSaving(false);
      return;
    }

    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) {
      setSaving(false);
      return;
    }

    const { error } = await supabase
      .from("profiles")
      .update({
        full_name: fullName.trim(),
        preferred_language: preferredLanguage,
        city: city.trim() || null,
        locality: locality.trim() || null,
        ward: ward.trim() || null,
        updated_at: new Date().toISOString(),
      })
      .eq("id", user.id);

    setSaving(false);
    if (error) {
      setErrorMsg(error.message);
      return;
    }
    setLocale(preferredLanguage);
    setSavedMsg("Profile updated successfully.");
  };

  return (
    <DashboardShell role="citizen" title="Citizen Profile" breadcrumb="Profile">
      <div className="mx-auto max-w-2xl space-y-6">
        <Card>
          <CardHeader className="flex flex-row items-center gap-4">
            <div className="flex h-14 w-14 items-center justify-center overflow-hidden rounded-full bg-[#0B1F3A] text-lg font-bold text-white">
              {avatarUrl ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={avatarUrl} alt={fullName || "Avatar"} className="h-full w-full object-cover" />
              ) : (
                <span>{(fullName || "C").charAt(0).toUpperCase()}</span>
              )}
            </div>
            <div>
              <CardTitle>{fullName || "Citizen Account"}</CardTitle>
              <div className="mt-1 flex items-center gap-2">
                <span className="text-xs text-[#64748B]">{email}</span>
                <Badge variant="primary">Citizen</Badge>
              </div>
            </div>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSave} className="space-y-4">
              {savedMsg && (
                <p className="flex items-center gap-1.5 text-xs font-medium text-[#059669]">
                  <CheckCircle2 className="h-4 w-4" />
                  {savedMsg}
                </p>
              )}
              {errorMsg && <p className="text-xs text-[#DC2626]">{errorMsg}</p>}

              <div className="space-y-1.5">
                <Label htmlFor="prof-email">Email (Managed by Auth)</Label>
                <Input id="prof-email" value={email} disabled />
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div className="space-y-1.5">
                  <Label htmlFor="prof-name">Full Name</Label>
                  <Input
                    id="prof-name"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    required
                  />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="prof-lang">Preferred Language</Label>
                  <select
                    id="prof-lang"
                    value={preferredLanguage}
                    onChange={(e) => setPreferredLanguage(e.target.value as Locale)}
                    className="flex h-11 w-full rounded-lg border border-[#E2E8F0] dark:border-[#1E324D] bg-white dark:bg-[#0B1626] px-3 text-sm"
                  >
                    <option value="en">English</option>
                    <option value="hi">हिन्दी (Hindi)</option>
                    <option value="mr">मराठी (Marathi)</option>
                  </select>
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="prof-city">City</Label>
                  <Input
                    id="prof-city"
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    placeholder="e.g., Mumbai"
                  />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="prof-locality">Locality</Label>
                  <Input
                    id="prof-locality"
                    value={locality}
                    onChange={(e) => setLocality(e.target.value)}
                    placeholder="e.g., Powai"
                  />
                </div>
                <div className="space-y-1.5 sm:col-span-2">
                  <Label htmlFor="prof-ward">Ward (Optional)</Label>
                  <Input
                    id="prof-ward"
                    value={ward}
                    onChange={(e) => setWard(e.target.value)}
                    placeholder="e.g., S Ward"
                  />
                </div>
              </div>

              <Button type="submit" variant="primary" disabled={saving}>
                {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
                <span>Save Profile</span>
              </Button>
            </form>
          </CardContent>
        </Card>
      </div>
    </DashboardShell>
  );
}
