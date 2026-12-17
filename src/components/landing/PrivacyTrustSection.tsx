"use client";

import {
  Eye,
  Lock,
  MapPinOff,
  Scale,
  Server,
  ShieldCheck,
} from "lucide-react";
import { useLanguage } from "@/components/shared/LanguageProvider";

const PRIVACY_ICONS = [
  ShieldCheck,
  Lock,
  MapPinOff,
  Scale,
  Server,
  Eye,
];

export function PrivacyTrustSection() {
  const { t } = useLanguage();

  return (
    <section className="py-16 sm:py-24 bg-[#F8FAFC] dark:bg-[#07111F]">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl mb-12">
          <p className="text-xs font-semibold uppercase tracking-wider text-[#0D9488] dark:text-teal-400">
            {t.privacy.eyebrow}
          </p>
          <h2 className="section-heading mt-2 font-bold text-[#0B1F3A] dark:text-white">
            {t.privacy.heading}
          </h2>
          <p className="mt-3 text-base sm:text-lg text-[#475569] dark:text-slate-300">
            {t.privacy.description}
          </p>
        </div>

        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {t.privacy.items.map((item, idx) => {
            const Icon = PRIVACY_ICONS[idx] ?? ShieldCheck;
            return (
              <div
                key={item.title}
                className="rounded-2xl border border-[#E2E8F0] dark:border-[#1E324D] bg-white dark:bg-[#0F1D30] p-6"
              >
                <div className="mb-4 flex h-10 w-10 items-center justify-center rounded-xl bg-blue-50 dark:bg-blue-950/60 text-[#2563EB] dark:text-blue-400">
                  <Icon className="h-5 w-5" />
                </div>
                <h3 className="text-base font-bold text-[#0B1F3A] dark:text-white">
                  {item.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-[#475569] dark:text-slate-300">
                  {item.description}
                </p>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
