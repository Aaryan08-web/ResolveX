"use client";

import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { useLanguage } from "@/components/shared/LanguageProvider";
import { Button } from "@/components/ui/button";

export function FinalCtaSection() {
  const { t } = useLanguage();

  return (
    <section className="relative overflow-hidden bg-gradient-to-br from-[#0B1F3A] via-[#133463] to-[#0D7A72] py-16 sm:py-24 text-white">
      {/* Subtle bridge-inspired SVG arch backdrop */}
      <svg
        aria-hidden="true"
        viewBox="0 0 1200 240"
        className="pointer-events-none absolute inset-x-0 bottom-0 w-full opacity-15"
        fill="none"
      >
        <path
          d="M0 220 Q300 40 600 130 T1200 100"
          stroke="#93C5FD"
          strokeWidth="2"
        />
        <path
          d="M0 240 Q400 70 750 150 T1200 130"
          stroke="#5EEAD4"
          strokeWidth="1.5"
        />
      </svg>

      <div className="relative mx-auto max-w-4xl px-4 text-center sm:px-6 lg:px-8">
        <h2 className="section-heading font-bold text-white">
          {t.cta.heading}
        </h2>
        <p className="mx-auto mt-4 max-w-2xl text-base sm:text-lg text-slate-200">
          {t.cta.description}
        </p>
        <div className="mt-8 flex flex-wrap items-center justify-center gap-4">
          <Link href="/report">
            <Button
              size="lg"
              className="bg-white text-[#0B1F3A] hover:bg-slate-100"
            >
              {t.cta.primary}
              <ArrowRight className="h-4 w-4" />
            </Button>
          </Link>
          <Link href="/demo">
            <Button
              variant="outline"
              size="lg"
              className="border-white/30 bg-white/10 text-white hover:bg-white/20"
            >
              {t.cta.secondary}
            </Button>
          </Link>
        </div>
      </div>
    </section>
  );
}
