"use client";

import {
  ArrowRight,
  Building2,
  CheckCircle2,
  Clock,
  FileText,
  History,
  ShieldCheck,
} from "lucide-react";
import { useLanguage } from "@/components/shared/LanguageProvider";
import { Badge } from "@/components/ui/badge";

export function ResolutionMemorySection() {
  const { t } = useLanguage();

  return (
    <section className="py-16 sm:py-24 bg-[#F8FAFC] dark:bg-[#07111F]">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between mb-10">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold uppercase tracking-wider text-[#0D9488] dark:text-teal-400">
              {t.resolutionMemory.eyebrow}
            </p>
            <h2 className="section-heading mt-2 font-bold text-[#0B1F3A] dark:text-white">
              {t.resolutionMemory.heading}
            </h2>
            <p className="mt-3 text-base text-[#475569] dark:text-slate-300">
              {t.resolutionMemory.description}
            </p>
          </div>
          <Badge variant="demo">{t.resolutionMemory.illustrativeLabel}</Badge>
        </div>

        <div className="grid grid-cols-1 items-stretch gap-6 lg:grid-cols-11">
          {/* Left: New Complaint */}
          <div className="lg:col-span-5 rounded-2xl border border-[#E2E8F0] dark:border-[#1E324D] bg-white dark:bg-[#0F1D30] p-6 flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between mb-4">
                <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[#2563EB] dark:text-blue-400">
                  <FileText className="h-4 w-4" />
                  {t.resolutionMemory.leftTitle}
                </span>
                <Badge variant="primary">मराठी</Badge>
              </div>
              <p className="text-xs font-medium text-[#64748B] dark:text-slate-400 mb-2">
                {t.resolutionMemory.newReportLang}
              </p>
              <blockquote className="rounded-xl border border-[#E2E8F0] dark:border-[#1E324D] bg-[#F8FAFC] dark:bg-[#0B1626] p-4 text-base font-semibold text-[#0B1F3A] dark:text-white leading-relaxed">
                “{t.resolutionMemory.newReportText}”
              </blockquote>
              <p className="mt-3 text-xs text-[#475569] dark:text-slate-400">
                Meaning: {t.resolutionMemory.newReportTrans}
              </p>
            </div>
            <div className="mt-5 pt-4 border-t border-[#E2E8F0] dark:border-[#1E324D] text-xs text-[#64748B] dark:text-slate-400">
              Param 2 vector query retrieves verified historical records without translating or generating text.
            </div>
          </div>

          {/* Center Connector */}
          <div className="lg:col-span-1 flex items-center justify-center">
            <div className="flex h-10 w-10 items-center justify-center rounded-full border border-[#E2E8F0] dark:border-[#1E324D] bg-white dark:bg-[#0F1D30] text-[#0D9488] shadow-xs rotate-90 lg:rotate-0">
              <ArrowRight className="h-4 w-4" />
            </div>
          </div>

          {/* Right: Retrieved Resolution */}
          <div className="lg:col-span-5 rounded-2xl border border-[#0D9488]/30 dark:border-[#0D9488]/40 bg-white dark:bg-[#0F1D30] p-6 flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between mb-4">
                <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[#0D9488] dark:text-teal-300">
                  <History className="h-4 w-4" />
                  {t.resolutionMemory.rightTitle}
                </span>
                <Badge variant="emerald">
                  <CheckCircle2 className="h-3 w-3" />
                  {t.resolutionMemory.pastStatus}
                </Badge>
              </div>

              <div className="space-y-3">
                <div className="rounded-xl bg-teal-50/60 dark:bg-teal-950/30 border border-teal-200/70 dark:border-teal-800/50 p-4">
                  <p className="text-xs font-semibold text-[#0D9488] dark:text-teal-300 mb-1">
                    Recorded Resolution Action
                  </p>
                  <p className="text-sm font-medium text-[#0B1F3A] dark:text-white leading-relaxed">
                    {t.resolutionMemory.pastAction}
                  </p>
                </div>

                <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 text-xs">
                  <div className="flex items-center gap-2 rounded-lg border border-[#E2E8F0] dark:border-[#1E324D] p-2.5">
                    <Building2 className="h-4 w-4 text-[#2563EB]" />
                    <span className="font-medium text-[#0F172A] dark:text-slate-200">
                      {t.resolutionMemory.pastDept}
                    </span>
                  </div>
                  <div className="flex items-center gap-2 rounded-lg border border-[#E2E8F0] dark:border-[#1E324D] p-2.5">
                    <Clock className="h-4 w-4 text-[#0D9488]" />
                    <span className="font-medium text-[#0F172A] dark:text-slate-200">
                      {t.resolutionMemory.pastDuration}
                    </span>
                  </div>
                </div>
              </div>
            </div>

            <div className="mt-5 flex items-center gap-2 pt-4 border-t border-[#E2E8F0] dark:border-[#1E324D] text-xs font-medium text-[#059669] dark:text-emerald-400">
              <ShieldCheck className="h-4 w-4" />
              <span>{t.resolutionMemory.pastRecurrence}</span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
