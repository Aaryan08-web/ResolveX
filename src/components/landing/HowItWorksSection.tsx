"use client";

import {
  Building2,
  CheckCheck,
  FileEdit,
  GitFork,
  Route,
} from "lucide-react";
import { useLanguage } from "@/components/shared/LanguageProvider";

const STEP_ICONS = [FileEdit, GitFork, Building2, Route, CheckCheck];

export function HowItWorksSection() {
  const { t } = useLanguage();

  return (
    <section
      id="how-it-works"
      className="border-y border-[#E2E8F0] dark:border-[#1E324D] bg-white dark:bg-[#0B1626] py-16 sm:py-24"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl mb-12">
          <p className="text-xs font-semibold uppercase tracking-wider text-[#0D9488] dark:text-teal-400">
            {t.howItWorks.eyebrow}
          </p>
          <h2 className="section-heading mt-2 font-bold text-[#0B1F3A] dark:text-white">
            {t.howItWorks.heading}
          </h2>
          <p className="mt-3 text-base sm:text-lg text-[#475569] dark:text-slate-300">
            {t.howItWorks.description}
          </p>
        </div>

        <div className="relative grid grid-cols-1 gap-6 md:grid-cols-5">
          {/* Desktop connector line */}
          <div
            aria-hidden="true"
            className="hidden md:block absolute top-8 left-[10%] right-[10%] h-0.5 bg-gradient-to-r from-[#2563EB] via-[#0D9488] to-[#059669] opacity-30"
          />

          {t.howItWorks.steps.map((step, index) => {
            const Icon = STEP_ICONS[index] ?? FileEdit;
            return (
              <div
                key={step.title}
                className="relative flex flex-col rounded-2xl border border-[#E2E8F0] dark:border-[#1E324D] bg-[#F8FAFC] dark:bg-[#0F1D30] p-5"
              >
                <div className="flex items-center justify-between mb-4">
                  <div className="relative z-10 flex h-12 w-12 items-center justify-center rounded-xl bg-[#0B1F3A] dark:bg-[#2563EB] text-white shadow-xs">
                    <Icon className="h-5 w-5" />
                  </div>
                  <span className="font-mono text-xs font-bold text-[#64748B] dark:text-slate-400">
                    0{index + 1}
                  </span>
                </div>
                <h3 className="text-base font-bold text-[#0B1F3A] dark:text-white">
                  {step.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-[#475569] dark:text-slate-300">
                  {step.description}
                </p>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
