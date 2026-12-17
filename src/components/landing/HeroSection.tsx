"use client";

import Link from "next/link";
import { motion } from "motion/react";
import {
  ArrowRight,
  CheckCircle2,
  Droplets,
  Globe2,
  MapPin,
  Search,
  ShieldCheck,
  Sparkles,
  Users,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useLanguage } from "@/components/shared/LanguageProvider";
import { useAccessibility } from "@/components/accessibility/AccessibilityProvider";

export function HeroSection() {
  const { t } = useLanguage();
  const { reducedMotion } = useAccessibility();

  const sampleComplaints = [
    {
      lang: "English",
      badgeClass: "bg-blue-50 text-[#1D4ED8] border-blue-200 dark:bg-blue-950/60 dark:text-blue-300 dark:border-blue-800/60",
      text: "No water supply in Hadapsar for three days.",
      dotColor: "#2563EB",
    },
    {
      lang: "हिन्दी",
      badgeClass: "bg-teal-50 text-[#0D9488] border-teal-200 dark:bg-teal-950/60 dark:text-teal-300 dark:border-teal-800/60",
      text: "हडपसर में तीन दिनों से पानी नहीं आ रहा है।",
      dotColor: "#0D9488",
    },
    {
      lang: "मराठी",
      badgeClass: "bg-amber-50 text-amber-800 border-amber-200 dark:bg-amber-950/60 dark:text-amber-300 dark:border-amber-800/60",
      text: "हडपसरमध्ये तीन दिवसांपासून पाणी येत नाही.",
      dotColor: "#F59E0B",
    },
  ];

  return (
    <section
      id="home"
      className="relative overflow-hidden border-b border-[#E2E8F0] dark:border-[#1E324D] bg-[#F8FAFC] dark:bg-[#07111F]"
    >
      {/* Subtle grid backdrop */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[linear-gradient(to_right,#e2e8f0_1px,transparent_1px),linear-gradient(to_bottom,#e2e8f0_1px,transparent_1px)] dark:bg-[linear-gradient(to_right,#15253c_1px,transparent_1px),linear-gradient(to_bottom,#15253c_1px,transparent_1px)] bg-[size:48px_48px] opacity-35 dark:opacity-25 [mask-image:radial-gradient(ellipse_75%_60%_at_50%_0%,#000_70%,transparent_100%)]"
      />

      <div className="relative mx-auto max-w-7xl px-4 py-12 sm:px-6 sm:py-16 lg:px-8 lg:py-20">
        <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12 lg:gap-10">
          {/* Left Column */}
          <div className="lg:col-span-6 space-y-6">
            <Badge variant="primary" className="py-1.5 px-3.5 text-xs font-semibold">
              <Sparkles className="h-3.5 w-3.5 text-[#F59E0B]" />
              <span>{t.hero.badge}</span>
            </Badge>

            <h1 className="hero-heading font-bold text-[#0B1F3A] dark:text-white">
              <span className="block">{t.hero.headlinePart1}</span>
              <span className="block">{t.hero.headlinePart2}</span>
              <span className="block bg-gradient-to-r from-[#2563EB] to-[#0D9488] bg-clip-text text-transparent">
                {t.hero.headlineAccent}
              </span>
            </h1>

            <p className="max-w-xl text-base sm:text-lg leading-relaxed text-[#475569] dark:text-slate-300">
              {t.hero.description}
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <Link href="/report">
                <Button variant="primary" size="lg">
                  {t.hero.primaryCta}
                  <ArrowRight className="h-4 w-4" />
                </Button>
              </Link>
              <Link href="#interactive-demo">
                <Button variant="outline" size="lg">
                  {t.hero.secondaryCta}
                </Button>
              </Link>
            </div>

            <div className="flex flex-wrap items-center gap-x-6 gap-y-2 text-sm font-medium text-[#475569] dark:text-slate-300">
              <Link
                href="/track"
                className="inline-flex items-center gap-1.5 hover:text-[#2563EB] dark:hover:text-blue-400 transition-colors"
              >
                <Search className="h-3.5 w-3.5" />
                <span>{t.hero.trackComplaint}</span>
              </Link>
              <Link
                href="/authority/login"
                className="inline-flex items-center gap-1.5 hover:text-[#0D9488] dark:hover:text-teal-400 transition-colors"
              >
                <ShieldCheck className="h-3.5 w-3.5" />
                <span>{t.hero.authoritySignIn}</span>
              </Link>
            </div>

            {/* Trust Indicators */}
            <div className="grid grid-cols-1 gap-3 pt-4 border-t border-[#E2E8F0] dark:border-[#1E324D] sm:grid-cols-3">
              <div className="flex items-center gap-2 text-xs font-medium text-[#0F172A] dark:text-slate-200">
                <Globe2 className="h-4 w-4 shrink-0 text-[#2563EB]" />
                <span>{t.hero.trust1}</span>
              </div>
              <div className="flex items-center gap-2 text-xs font-medium text-[#0F172A] dark:text-slate-200">
                <CheckCircle2 className="h-4 w-4 shrink-0 text-[#0D9488]" />
                <span>{t.hero.trust2}</span>
              </div>
              <div className="flex items-center gap-2 text-xs font-medium text-[#0F172A] dark:text-slate-200">
                <Users className="h-4 w-4 shrink-0 text-[#F59E0B]" />
                <span>{t.hero.trust3}</span>
              </div>
            </div>
          </div>

          {/* Right Column: Interactive Civic Intelligence Visualisation */}
          <div className="lg:col-span-6">
            <div className="relative rounded-2xl border border-[#E2E8F0] dark:border-[#1E324D] bg-white dark:bg-[#0F1D30] p-4 sm:p-5 shadow-[0_12px_36px_-12px_rgba(11,31,58,0.12)] dark:shadow-[0_12px_36px_-12px_rgba(0,0,0,0.5)]">
              {/* Top bar */}
              <div className="flex items-center justify-between gap-2 pb-3 mb-4 border-b border-[#E2E8F0] dark:border-[#1E324D]">
                <div className="flex items-center gap-2">
                  <span className="h-2.5 w-2.5 rounded-full bg-[#2563EB]" />
                  <span className="text-xs font-semibold text-[#0B1F3A] dark:text-slate-200">
                    Hadapsar Civic Grid
                  </span>
                </div>
                <Badge variant="demo" className="text-[11px] py-0.5 px-2.5">
                  {t.hero.demoLabel}
                </Badge>
              </div>

              {/* Vector Neighbourhood Map + Connection Lines */}
              <div className="relative mb-4 overflow-hidden rounded-xl border border-[#E2E8F0] dark:border-[#1E324D] bg-[#F8FAFC] dark:bg-[#091526] p-3">
                <svg
                  viewBox="0 0 460 150"
                  className="w-full h-auto"
                  role="img"
                  aria-label="Stylised neighbourhood map of Hadapsar showing three multilingual reports connecting to one shared water supply incident"
                >
                  {/* Subtle neighbourhood streets */}
                  <g className="stroke-slate-200 dark:stroke-[#1E324D]" strokeWidth="1.5">
                    <path d="M10 38 H450" />
                    <path d="M10 92 H450" />
                    <path d="M85 10 V140" />
                    <path d="M210 10 V140" />
                    <path d="M350 10 V140" />
                    <path d="M20 130 L170 20" strokeDasharray="4 4" />
                  </g>

                  {/* Animated connection lines to central hub */}
                  <motion.path
                    d="M72 42 Q165 42 230 76"
                    fill="none"
                    stroke="#2563EB"
                    strokeWidth="2"
                    strokeDasharray="5 4"
                    initial={reducedMotion ? false : { pathLength: 0.2, opacity: 0.4 }}
                    animate={reducedMotion ? undefined : { pathLength: 1, opacity: 1 }}
                    transition={{ duration: 1.2, repeat: Infinity, repeatType: "reverse", ease: "easeInOut" }}
                  />
                  <motion.path
                    d="M125 112 Q180 95 230 76"
                    fill="none"
                    stroke="#0D9488"
                    strokeWidth="2"
                    strokeDasharray="5 4"
                    initial={reducedMotion ? false : { pathLength: 0.2, opacity: 0.4 }}
                    animate={reducedMotion ? undefined : { pathLength: 1, opacity: 1 }}
                    transition={{ duration: 1.4, delay: 0.2, repeat: Infinity, repeatType: "reverse", ease: "easeInOut" }}
                  />
                  <motion.path
                    d="M385 48 Q310 56 230 76"
                    fill="none"
                    stroke="#F59E0B"
                    strokeWidth="2"
                    strokeDasharray="5 4"
                    initial={reducedMotion ? false : { pathLength: 0.2, opacity: 0.4 }}
                    animate={reducedMotion ? undefined : { pathLength: 1, opacity: 1 }}
                    transition={{ duration: 1.3, delay: 0.35, repeat: Infinity, repeatType: "reverse", ease: "easeInOut" }}
                  />

                  {/* Complaint pins */}
                  <g>
                    <circle cx="72" cy="42" r="7" fill="#2563EB" />
                    <circle cx="72" cy="42" r="12" fill="#2563EB" fillOpacity="0.18" />
                    <text x="52" y="26" fontSize="10" fontWeight="600" className="fill-[#0B1F3A] dark:fill-slate-200">
                      EN Report
                    </text>
                  </g>
                  <g>
                    <circle cx="125" cy="112" r="7" fill="#0D9488" />
                    <circle cx="125" cy="112" r="12" fill="#0D9488" fillOpacity="0.18" />
                    <text x="104" y="135" fontSize="10" fontWeight="600" className="fill-[#0B1F3A] dark:fill-slate-200">
                      हिन्दी
                    </text>
                  </g>
                  <g>
                    <circle cx="385" cy="48" r="7" fill="#F59E0B" />
                    <circle cx="385" cy="48" r="12" fill="#F59E0B" fillOpacity="0.2" />
                    <text x="366" y="32" fontSize="10" fontWeight="600" className="fill-[#0B1F3A] dark:fill-slate-200">
                      मराठी
                    </text>
                  </g>

                  {/* Central Shared Incident Hub */}
                  <circle cx="230" cy="76" r="18" fill="#0B1F3A" className="stroke-[#2563EB]" strokeWidth="2.5" />
                  <circle cx="230" cy="76" r="6" fill="#2DD4BF" />
                </svg>
              </div>

              {/* Three Multilingual Complaint Cards */}
              <div className="space-y-2.5 mb-4">
                {sampleComplaints.map((item, idx) => (
                  <motion.div
                    key={item.lang}
                    initial={reducedMotion ? false : { opacity: 0, y: 6 }}
                    animate={reducedMotion ? undefined : { opacity: 1, y: 0 }}
                    transition={{ duration: 0.35, delay: idx * 0.1 }}
                    className="flex items-start justify-between gap-3 rounded-xl border border-[#E2E8F0] dark:border-[#1E324D] bg-[#F8FAFC] dark:bg-[#0B1626] p-3"
                  >
                    <div className="flex items-start gap-2.5 min-w-0">
                      <span
                        className="mt-1.5 h-2 w-2 shrink-0 rounded-full"
                        style={{ backgroundColor: item.dotColor }}
                      />
                      <p className="text-xs sm:text-sm font-medium text-[#0F172A] dark:text-slate-100 leading-snug">
                        {item.text}
                      </p>
                    </div>
                    <span
                      className={`shrink-0 rounded-md border px-2 py-0.5 text-[11px] font-semibold ${item.badgeClass}`}
                    >
                      {item.lang}
                    </span>
                  </motion.div>
                ))}
              </div>

              {/* Final Shared Incident Preview Card */}
              <div className="rounded-xl border border-[#2563EB]/30 dark:border-[#2563EB]/40 bg-gradient-to-br from-blue-50/90 to-teal-50/70 dark:from-[#10233D] dark:to-[#0C2632] p-4">
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div className="flex items-center gap-2.5">
                    <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#2563EB] text-white">
                      <Droplets className="h-4 w-4" />
                    </div>
                    <div>
                      <p className="text-sm font-bold text-[#0B1F3A] dark:text-white">
                        {t.hero.sharedIncidentTitle}
                      </p>
                      <p className="flex items-center gap-1 text-xs text-[#475569] dark:text-slate-300">
                        <MapPin className="h-3 w-3 text-[#0D9488]" />
                        <span>{t.hero.sharedIncidentLocation}</span>
                      </p>
                    </div>
                  </div>
                  <Badge variant="saffron" className="text-[11px]">
                    {t.hero.sharedIncidentStatus}
                  </Badge>
                </div>

                <div className="mt-3 flex flex-wrap items-center justify-between gap-2 pt-3 border-t border-blue-200/60 dark:border-[#1E3A5F] text-xs">
                  <span className="font-semibold text-[#1D4ED8] dark:text-blue-300">
                    {t.hero.sharedIncidentCount}
                  </span>
                  <span className="font-medium text-[#0F172A] dark:text-slate-200">
                    {t.hero.sharedIncidentDept}
                  </span>
                </div>
              </div>

              <p className="mt-3 text-[11px] text-center text-[#64748B] dark:text-slate-400">
                {t.hero.demoCaption}
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
