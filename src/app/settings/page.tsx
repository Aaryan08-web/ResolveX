"use client";

import { DashboardShell } from "@/components/dashboard/DashboardShell";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useTheme, type ThemeMode } from "@/components/shared/ThemeProvider";
import {
  LOCALE_LABELS,
  useLanguage,
  type Locale,
} from "@/components/shared/LanguageProvider";
import {
  useAccessibility,
  type TextScale,
} from "@/components/accessibility/AccessibilityProvider";
import { cn } from "@/lib/utilities/cn";

export default function SettingsPage() {
  const { theme, setTheme } = useTheme();
  const { locale, setLocale } = useLanguage();
  const {
    textScale,
    highContrast,
    reducedMotion,
    setTextScale,
    setHighContrast,
    setReducedMotion,
    resetPreferences,
  } = useAccessibility();

  return (
    <DashboardShell
      role="citizen"
      title="Language & Accessibility Settings"
      breadcrumb="Settings"
    >
      <div className="mx-auto max-w-2xl space-y-6">
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Interface Language</CardTitle>
          </CardHeader>
          <CardContent className="flex flex-wrap gap-2">
            {(["en", "hi", "mr"] as Locale[]).map((code) => (
              <button
                key={code}
                type="button"
                onClick={() => setLocale(code)}
                className={cn(
                  "rounded-lg border px-4 py-2 text-sm font-medium cursor-pointer",
                  locale === code
                    ? "border-[#2563EB] bg-[#2563EB] text-white"
                    : "border-[#E2E8F0] dark:border-[#1E324D]"
                )}
              >
                {LOCALE_LABELS[code].native}
              </button>
            ))}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-base">Appearance &amp; Theme</CardTitle>
          </CardHeader>
          <CardContent className="flex flex-wrap gap-2">
            {(["system", "light", "dark"] as ThemeMode[]).map((mode) => (
              <button
                key={mode}
                type="button"
                onClick={() => setTheme(mode)}
                className={cn(
                  "rounded-lg border px-4 py-2 text-sm font-medium capitalize cursor-pointer",
                  theme === mode
                    ? "border-[#2563EB] bg-[#2563EB] text-white"
                    : "border-[#E2E8F0] dark:border-[#1E324D]"
                )}
              >
                {mode}
              </button>
            ))}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-base">Accessibility Preferences</CardTitle>
          </CardHeader>
          <CardContent className="space-y-5">
            <div>
              <p className="text-xs font-semibold text-[#64748B] mb-2">Text Size</p>
              <div className="flex flex-wrap gap-2">
                {(
                  [
                    { value: "normal", label: "Standard (16px)" },
                    { value: "large", label: "Large (18px)" },
                    { value: "xlarge", label: "Extra Large (20px)" },
                  ] as { value: TextScale; label: string }[]
                ).map((s) => (
                  <button
                    key={s.value}
                    type="button"
                    onClick={() => setTextScale(s.value)}
                    className={cn(
                      "rounded-lg border px-3.5 py-2 text-xs font-semibold cursor-pointer",
                      textScale === s.value
                        ? "border-[#2563EB] bg-[#2563EB] text-white"
                        : "border-[#E2E8F0] dark:border-[#1E324D]"
                    )}
                  >
                    {s.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex items-center justify-between pt-3 border-t border-[#E2E8F0] dark:border-[#1E324D]">
              <span className="text-sm font-medium">High Contrast Borders</span>
              <Button
                type="button"
                size="sm"
                variant={highContrast ? "primary" : "outline"}
                onClick={() => setHighContrast(!highContrast)}
              >
                {highContrast ? "Enabled" : "Disabled"}
              </Button>
            </div>

            <div className="flex items-center justify-between pt-3 border-t border-[#E2E8F0] dark:border-[#1E324D]">
              <span className="text-sm font-medium">Reduced Motion</span>
              <Button
                type="button"
                size="sm"
                variant={reducedMotion ? "primary" : "outline"}
                onClick={() => setReducedMotion(!reducedMotion)}
              >
                {reducedMotion ? "Enabled" : "Disabled"}
              </Button>
            </div>

            <Button variant="ghost" size="sm" onClick={resetPreferences}>
              Reset Accessibility Defaults
            </Button>
          </CardContent>
        </Card>
      </div>
    </DashboardShell>
  );
}
