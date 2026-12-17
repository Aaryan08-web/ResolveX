"use client";

import { Navbar } from "@/components/navigation/Navbar";
import { Footer } from "@/components/navigation/Footer";
import { InteractiveDemoWidget } from "@/components/landing/InteractiveDemoSection";
import { JudgeWalkthrough } from "@/components/demo/JudgeWalkthrough";
import { useLanguage } from "@/components/shared/LanguageProvider";

export default function DemoPage() {
  const { t } = useLanguage();

  return (
    <div className="flex min-h-screen flex-col">
      <Navbar />
      <main className="flex-1 bg-[#F8FAFC] dark:bg-[#07111F] py-12 sm:py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-12">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold uppercase tracking-wider text-[#2563EB] dark:text-blue-400">
              {t.demo.eyebrow}
            </p>
            <h1 className="section-heading mt-2 font-bold text-[#0B1F3A] dark:text-white">
              {t.demo.heading}
            </h1>
            <p className="mt-3 text-base text-[#475569] dark:text-slate-300">
              {t.demo.description}
            </p>
          </div>

          <JudgeWalkthrough />

          <InteractiveDemoWidget standalone />
        </div>
      </main>
      <Footer />
    </div>
  );
}
