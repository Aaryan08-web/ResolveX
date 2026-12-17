"use client";

import { Check, Globe, Accessibility } from "lucide-react";
import { useLanguage } from "@/components/shared/LanguageProvider";
import { Badge } from "@/components/ui/badge";
import { MUMBAI_MULTILINGUAL_REPORTS } from "@/data/demo/mumbai-multilingual-reports";

export function LanguagesAccessibilitySection() {
  const { t } = useLanguage();

  return (
    <section className="py-16 sm:py-24 bg-white dark:bg-[#0B1626] border-y border-[#E2E8F0] dark:border-[#1E324D]">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl mb-12">
          <p className="text-xs font-semibold uppercase tracking-wider text-[#2563EB] dark:text-blue-400">
            {t.languages.eyebrow}
          </p>
          <h2 className="section-heading mt-2 font-bold text-[#0B1F3A] dark:text-white">
            {t.languages.heading}
          </h2>
          <p className="mt-3 text-base sm:text-lg text-[#475569] dark:text-slate-300">
            {t.languages.description}
          </p>
        </div>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          {/* Languages Column */}
          <div className="lg:col-span-7 space-y-5">
            <div className="rounded-2xl border border-[#E2E8F0] dark:border-[#1E324D] bg-[#F8FAFC] dark:bg-[#0F1D30] p-6">
              <div className="flex items-center gap-2 mb-2">
                <Globe className="h-4 w-4 text-[#2563EB]" />
                <h3 className="text-base font-bold text-[#0B1F3A] dark:text-white">
                  {t.languages.uiLangTitle}
                </h3>
              </div>
              <p className="text-sm text-[#475569] dark:text-slate-300 mb-4">
                {t.languages.uiLangDesc}
              </p>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                {[
                  { name: "English", sub: "Interface Active", badge: "EN" },
                  { name: "हिन्दी", sub: "इंटरफ़ेस सक्रिय", badge: "HI" },
                  { name: "मराठी", sub: "इंटरफेस सक्रिय", badge: "MR" },
                ].map((lang) => (
                  <div
                    key={lang.badge}
                    className="rounded-xl border border-[#2563EB]/25 bg-white dark:bg-[#0B1626] p-3.5"
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-base font-bold text-[#0B1F3A] dark:text-white">
                        {lang.name}
                      </span>
                      <Badge variant="emerald" className="text-[10px]">
                        {lang.badge}
                      </Badge>
                    </div>
                    <p className="mt-1 text-xs text-[#059669] dark:text-emerald-400 font-medium">
                      {lang.sub}
                    </p>
                  </div>
                ))}
              </div>
            </div>

            <div className="rounded-2xl border border-[#E2E8F0] dark:border-[#1E324D] bg-[#F8FAFC] dark:bg-[#0F1D30] p-6">
              <div className="flex flex-wrap items-center justify-between gap-2 mb-1.5">
                <h3 className="text-base font-bold text-[#0B1F3A] dark:text-white">
                  {t.languages.modelLangTitle}
                </h3>
                <Badge variant="default" className="text-[10px]">
                  22 Scheduled + English
                </Badge>
              </div>
              <p className="text-sm text-[#475569] dark:text-slate-300 mb-4">
                {t.languages.modelLangDesc}
              </p>
              <div className="flex flex-wrap gap-2">
                {MUMBAI_MULTILINGUAL_REPORTS.map((lang) => (
                  <span
                    key={lang.code}
                    dir={lang.dir}
                    lang={lang.code}
                    title={`${lang.englishName} (${lang.nativeName})`}
                    className="rounded-lg border border-[#E2E8F0] dark:border-[#1E324D] bg-white dark:bg-[#0B1626] px-2.5 py-1 text-xs font-medium text-[#0F172A] dark:text-slate-200"
                  >
                    {lang.nativeName}
                  </span>
                ))}
              </div>
              <p className="mt-3 text-[11px] text-[#64748B] dark:text-slate-400">
                Transparency note: 3 languages have complete UI translations in Phase 1; 23 languages are shown in the illustrative Mumbai demo; live Param 2 evaluation across languages is scheduled for Phase 3 &amp; 8.
              </p>
            </div>
          </div>

          {/* Accessibility Column */}
          <div className="lg:col-span-5 rounded-2xl border border-[#E2E8F0] dark:border-[#1E324D] bg-[#F8FAFC] dark:bg-[#0F1D30] p-6 flex flex-col justify-between">
            <div>
              <div className="flex items-center gap-2 mb-4">
                <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#0D9488]/15 text-[#0D9488]">
                  <Accessibility className="h-5 w-5" />
                </div>
                <h3 className="text-base font-bold text-[#0B1F3A] dark:text-white">
                  {t.languages.a11yTitle}
                </h3>
              </div>

              <ul className="space-y-3">
                {t.languages.a11yItems.map((item) => (
                  <li
                    key={item}
                    className="flex items-start gap-2.5 text-sm text-[#0F172A] dark:text-slate-200"
                  >
                    <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-emerald-100 dark:bg-emerald-950/60 text-[#059669] dark:text-emerald-400">
                      <Check className="h-3.5 w-3.5" />
                    </span>
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="mt-6 rounded-xl border border-[#E2E8F0] dark:border-[#1E324D] bg-white dark:bg-[#0B1626] p-4 text-xs text-[#475569] dark:text-slate-300">
              Voice typing works through your device&apos;s built-in OS keyboard microphone inside standard text fields—no external speech API required.
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
