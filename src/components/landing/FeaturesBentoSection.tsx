"use client";

import {
  Activity,
  Building2,
  CheckCircle2,
  GitCompare,
  History,
  Languages,
  MapPin,
  Users,
} from "lucide-react";
import { useLanguage } from "@/components/shared/LanguageProvider";
import { Badge } from "@/components/ui/badge";

const FEATURE_META = [
  { icon: Languages, span: "lg:col-span-2", accent: "text-[#2563EB] bg-blue-50 dark:bg-blue-950/60" },
  { icon: Building2, span: "lg:col-span-2", accent: "text-[#0D9488] bg-teal-50 dark:bg-teal-950/60" },
  { icon: GitCompare, span: "lg:col-span-2", accent: "text-[#F59E0B] bg-amber-50 dark:bg-amber-950/60" },
  { icon: Users, span: "lg:col-span-3", accent: "text-[#2563EB] bg-blue-50 dark:bg-blue-950/60" },
  { icon: History, span: "lg:col-span-3", accent: "text-[#0D9488] bg-teal-50 dark:bg-teal-950/60" },
  { icon: CheckCircle2, span: "lg:col-span-2", accent: "text-[#059669] bg-emerald-50 dark:bg-emerald-950/60" },
  { icon: MapPin, span: "lg:col-span-2", accent: "text-[#2563EB] bg-blue-50 dark:bg-blue-950/60" },
  { icon: Activity, span: "lg:col-span-2", accent: "text-[#F59E0B] bg-amber-50 dark:bg-amber-950/60" },
];

export function FeaturesBentoSection() {
  const { t } = useLanguage();

  return (
    <section
      id="features"
      className="py-16 sm:py-24 bg-[#F8FAFC] dark:bg-[#07111F]"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl mb-12">
          <p className="text-xs font-semibold uppercase tracking-wider text-[#2563EB] dark:text-blue-400">
            {t.features.eyebrow}
          </p>
          <h2 className="section-heading mt-2 font-bold text-[#0B1F3A] dark:text-white">
            {t.features.heading}
          </h2>
          <p className="mt-3 text-base sm:text-lg text-[#475569] dark:text-slate-300">
            {t.features.description}
          </p>
        </div>

        <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-6">
          {t.features.items.map((item, idx) => {
            const meta = FEATURE_META[idx] ?? FEATURE_META[0];
            const Icon = meta.icon;
            return (
              <div
                key={item.title}
                className={`group flex flex-col justify-between rounded-2xl border border-[#E2E8F0] dark:border-[#1E324D] bg-white dark:bg-[#0F1D30] p-6 transition-all hover:border-[#2563EB]/40 hover:shadow-md ${meta.span}`}
              >
                <div>
                  <div className="flex items-start justify-between gap-3 mb-4">
                    <div
                      className={`flex h-11 w-11 items-center justify-center rounded-xl ${meta.accent}`}
                    >
                      <Icon className="h-5 w-5" />
                    </div>
                    {idx > 0 && (
                      <Badge variant="default" className="text-[10px] py-0.5 px-2">
                        {t.features.previewTag}
                      </Badge>
                    )}
                  </div>
                  <h3 className="text-lg font-bold text-[#0B1F3A] dark:text-white">
                    {item.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-[#475569] dark:text-slate-300">
                    {item.description}
                  </p>
                </div>

                {/* Varied subtle micro-visuals */}
                {idx === 0 && (
                  <div className="mt-5 flex flex-wrap gap-1.5 pt-4 border-t border-[#E2E8F0] dark:border-[#1E324D]">
                    <span className="rounded-md bg-slate-100 dark:bg-[#15253C] px-2.5 py-1 text-xs font-medium text-[#0B1F3A] dark:text-slate-200">
                      English
                    </span>
                    <span className="rounded-md bg-slate-100 dark:bg-[#15253C] px-2.5 py-1 text-xs font-medium text-[#0B1F3A] dark:text-slate-200">
                      हिन्दी
                    </span>
                    <span className="rounded-md bg-slate-100 dark:bg-[#15253C] px-2.5 py-1 text-xs font-medium text-[#0B1F3A] dark:text-slate-200">
                      मराठी
                    </span>
                  </div>
                )}

                {idx === 3 && (
                  <div className="mt-5 flex items-center justify-between rounded-xl bg-[#F8FAFC] dark:bg-[#0B1626] px-4 py-2.5 border border-[#E2E8F0] dark:border-[#1E324D] text-xs">
                    <span className="font-medium text-[#475569] dark:text-slate-300">
                      Original reports preserved
                    </span>
                    <span className="font-semibold text-[#2563EB] dark:text-blue-400">
                      1 Shared Incident
                    </span>
                  </div>
                )}

                {idx === 4 && (
                  <div className="mt-5 flex items-center justify-between rounded-xl bg-[#F8FAFC] dark:bg-[#0B1626] px-4 py-2.5 border border-[#E2E8F0] dark:border-[#1E324D] text-xs">
                    <span className="font-medium text-[#475569] dark:text-slate-300">
                      Source-backed retrieval
                    </span>
                    <span className="font-semibold text-[#0D9488] dark:text-teal-300">
                      No Generative AI
                    </span>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
