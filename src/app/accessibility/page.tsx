"use client";

import { Navbar } from "@/components/navigation/Navbar";
import { Footer } from "@/components/navigation/Footer";
import {
  useAccessibility,
  type TextScale,
} from "@/components/accessibility/AccessibilityProvider";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utilities/cn";

export default function AccessibilityPage() {
  const {
    textScale,
    highContrast,
    reducedMotion,
    setTextScale,
    setHighContrast,
    setReducedMotion,
    resetPreferences,
  } = useAccessibility();

  const scales: { value: TextScale; label: string }[] = [
    { value: "normal", label: "Standard (16px)" },
    { value: "large", label: "Large (18px)" },
    { value: "xlarge", label: "Extra Large (20px)" },
  ];

  return (
    <div className="flex min-h-screen flex-col">
      <Navbar />
      <main className="flex-1 bg-[#F8FAFC] dark:bg-[#07111F] py-12 sm:py-16">
        <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8 space-y-8">
          <div>
            <h1 className="section-heading font-bold text-[#0B1F3A] dark:text-white">
              Accessibility Controls
            </h1>
            <p className="mt-2 text-base text-[#475569] dark:text-slate-300">
              Adjust reading size, contrast, and motion preferences. Changes persist across pages.
            </p>
          </div>

          <div className="rounded-2xl border border-[#E2E8F0] dark:border-[#1E324D] bg-white dark:bg-[#0F1D30] p-6 space-y-6">
            <div>
              <h2 className="text-sm font-bold text-[#0B1F3A] dark:text-white mb-3">
                Text Size
              </h2>
              <div className="flex flex-wrap gap-2">
                {scales.map((s) => (
                  <button
                    key={s.value}
                    type="button"
                    onClick={() => setTextScale(s.value)}
                    className={cn(
                      "rounded-lg border px-4 py-2 text-sm font-medium cursor-pointer",
                      textScale === s.value
                        ? "border-[#2563EB] bg-[#2563EB] text-white"
                        : "border-[#E2E8F0] dark:border-[#1E324D] text-[#0F172A] dark:text-slate-200"
                    )}
                  >
                    {s.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex items-center justify-between border-t border-[#E2E8F0] dark:border-[#1E324D] pt-5">
              <div>
                <h2 className="text-sm font-bold text-[#0B1F3A] dark:text-white">
                  High Contrast Borders
                </h2>
                <p className="text-xs text-[#475569] dark:text-slate-400">
                  Increases border visibility around cards and form controls.
                </p>
              </div>
              <button
                type="button"
                role="switch"
                aria-checked={highContrast}
                onClick={() => setHighContrast(!highContrast)}
                className={cn(
                  "rounded-lg border px-4 py-2 text-xs font-semibold cursor-pointer",
                  highContrast
                    ? "border-[#2563EB] bg-[#2563EB] text-white"
                    : "border-[#E2E8F0] dark:border-[#1E324D] text-[#0F172A] dark:text-slate-200"
                )}
              >
                {highContrast ? "Enabled" : "Disabled"}
              </button>
            </div>

            <div className="flex items-center justify-between border-t border-[#E2E8F0] dark:border-[#1E324D] pt-5">
              <div>
                <h2 className="text-sm font-bold text-[#0B1F3A] dark:text-white">
                  Reduced Motion
                </h2>
                <p className="text-xs text-[#475569] dark:text-slate-400">
                  Disables decorative animations and transitions.
                </p>
              </div>
              <button
                type="button"
                role="switch"
                aria-checked={reducedMotion}
                onClick={() => setReducedMotion(!reducedMotion)}
                className={cn(
                  "rounded-lg border px-4 py-2 text-xs font-semibold cursor-pointer",
                  reducedMotion
                    ? "border-[#2563EB] bg-[#2563EB] text-white"
                    : "border-[#E2E8F0] dark:border-[#1E324D] text-[#0F172A] dark:text-slate-200"
                )}
              >
                {reducedMotion ? "Enabled" : "Disabled"}
              </button>
            </div>

            <div className="border-t border-[#E2E8F0] dark:border-[#1E324D] pt-5">
              <Button variant="outline" size="sm" onClick={resetPreferences}>
                Reset Accessibility Defaults
              </Button>
            </div>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}
