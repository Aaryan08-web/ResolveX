"use client";

import { useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  Building2,
  CheckCircle2,
  Clock,
  GitMerge,
  Layers,
  MapPin,
} from "lucide-react";
import { DEMO_SCENARIOS } from "@/data/demo/scenarios";
import { useLanguage } from "@/components/shared/LanguageProvider";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utilities/cn";

export function InteractiveDemoWidget({
  standalone = false,
}: {
  standalone?: boolean;
}) {
  const { t, locale } = useLanguage();
  const [selectedId, setSelectedId] = useState<string>(DEMO_SCENARIOS[0].id);

  const scenario =
    DEMO_SCENARIOS.find((s) => s.id === selectedId) ?? DEMO_SCENARIOS[0];

  return (
    <div className="rounded-2xl border border-[#E2E8F0] dark:border-[#1E324D] bg-white dark:bg-[#0F1D30] p-5 sm:p-8 shadow-sm">
      <div className="flex flex-wrap items-center justify-between gap-3 pb-6 border-b border-[#E2E8F0] dark:border-[#1E324D]">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-[#2563EB] dark:text-blue-400">
            {t.demo.selectScenario}
          </p>
          <div className="mt-3 flex flex-wrap gap-2">
            {DEMO_SCENARIOS.map((item) => {
              const active = item.id === scenario.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setSelectedId(item.id)}
                  className={cn(
                    "rounded-lg border px-3.5 py-2 text-xs sm:text-sm font-medium transition-all cursor-pointer",
                    active
                      ? "border-[#2563EB] bg-[#2563EB] text-white shadow-xs"
                      : "border-[#E2E8F0] dark:border-[#1E324D] bg-[#F8FAFC] dark:bg-[#0B1626] text-[#0F172A] dark:text-slate-200 hover:border-[#2563EB]/50"
                  )}
                >
                  {item.title[locale]}
                </button>
              );
            })}
          </div>
        </div>
        <Badge variant="demo">{t.demo.illustrativeBadge}</Badge>
      </div>

      <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Left: 3 Multilingual Citizen Reports */}
        <div className="lg:col-span-7 space-y-3">
          <h3 className="text-sm font-semibold text-[#0B1F3A] dark:text-slate-200 flex items-center gap-2">
            <Layers className="h-4 w-4 text-[#2563EB]" />
            <span>{t.demo.incomingReports}</span>
          </h3>
          <div className="space-y-3">
            {scenario.reports.map((report) => (
              <div
                key={report.id}
                className="rounded-xl border border-[#E2E8F0] dark:border-[#1E324D] bg-[#F8FAFC] dark:bg-[#0B1626] p-4"
              >
                <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
                  <Badge variant="primary" className="text-[11px]">
                    {report.language}
                  </Badge>
                  <div className="flex items-center gap-3 text-xs text-[#64748B] dark:text-slate-400">
                    <span className="inline-flex items-center gap-1">
                      <MapPin className="h-3 w-3" />
                      {report.landmark}
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <Clock className="h-3 w-3" />
                      {report.timeAgo}
                    </span>
                  </div>
                </div>
                <p className="text-sm sm:text-base font-medium text-[#0F172A] dark:text-white leading-relaxed">
                  {report.text}
                </p>
              </div>
            ))}
          </div>
        </div>

        {/* Right: Connected Shared Incident + Explanation */}
        <div className="lg:col-span-5 flex flex-col justify-between rounded-xl border border-[#2563EB]/25 dark:border-[#1E3A5F] bg-gradient-to-b from-blue-50/60 to-white dark:from-[#10233D] dark:to-[#0B1626] p-5">
          <div className="space-y-4">
            <div className="flex items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[#0D9488] dark:text-teal-300">
                <GitMerge className="h-3.5 w-3.5" />
                {t.demo.matchedIncident}
              </span>
              <Badge variant="saffron">{scenario.status[locale]}</Badge>
            </div>

            <div>
              <h4 className="text-lg font-bold text-[#0B1F3A] dark:text-white">
                {scenario.sharedIncidentTitle[locale]}
              </h4>
              <div className="mt-2 grid grid-cols-1 gap-2 text-xs sm:grid-cols-2">
                <div className="rounded-lg border border-[#E2E8F0] dark:border-[#1E324D] bg-white dark:bg-[#0F1D30] p-2.5">
                  <span className="block text-[11px] text-[#64748B] dark:text-slate-400">
                    {t.demo.suggestedDept}
                  </span>
                  <span className="mt-0.5 flex items-center gap-1.5 font-semibold text-[#0F172A] dark:text-white">
                    <Building2 className="h-3.5 w-3.5 text-[#2563EB]" />
                    {scenario.department[locale]}
                  </span>
                </div>
                <div className="rounded-lg border border-[#E2E8F0] dark:border-[#1E324D] bg-white dark:bg-[#0F1D30] p-2.5">
                  <span className="block text-[11px] text-[#64748B] dark:text-slate-400">
                    {t.demo.locality}
                  </span>
                  <span className="mt-0.5 flex items-center gap-1.5 font-semibold text-[#0F172A] dark:text-white">
                    <MapPin className="h-3.5 w-3.5 text-[#0D9488]" />
                    {scenario.locality[locale]}
                  </span>
                </div>
              </div>
            </div>

            <div className="pt-2 border-t border-[#E2E8F0] dark:border-[#1E324D]">
              <p className="text-xs font-semibold text-[#0B1F3A] dark:text-slate-200 mb-1.5">
                {t.demo.matchingExplanation}
              </p>
              <p className="text-xs sm:text-sm leading-relaxed text-[#475569] dark:text-slate-300">
                {scenario.explanation[locale]}
              </p>
              <ul className="mt-3 space-y-1.5">
                {scenario.signals[locale].map((sig) => (
                  <li
                    key={sig}
                    className="flex items-start gap-2 text-xs text-[#0F172A] dark:text-slate-200"
                  >
                    <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#059669]" />
                    <span>{sig}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          <div className="mt-6 flex flex-wrap gap-2.5 pt-4 border-t border-[#E2E8F0] dark:border-[#1E324D]">
            <Link href="/report" className="flex-1">
              <Button variant="primary" className="w-full">
                {t.demo.cta}
                <ArrowRight className="h-4 w-4" />
              </Button>
            </Link>
            {!standalone && (
              <Link href="/demo">
                <Button variant="outline">{t.demo.openFullDemo}</Button>
              </Link>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export function InteractiveDemoSection() {
  const { t } = useLanguage();

  return (
    <section
      id="interactive-demo"
      className="py-16 sm:py-24 bg-[#F8FAFC] dark:bg-[#07111F]"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl mb-10">
          <p className="text-xs font-semibold uppercase tracking-wider text-[#2563EB] dark:text-blue-400">
            {t.demo.eyebrow}
          </p>
          <h2 className="section-heading mt-2 font-bold text-[#0B1F3A] dark:text-white">
            {t.demo.heading}
          </h2>
          <p className="mt-3 text-base sm:text-lg text-[#475569] dark:text-slate-300">
            {t.demo.description}
          </p>
        </div>

        <InteractiveDemoWidget />
      </div>
    </section>
  );
}
