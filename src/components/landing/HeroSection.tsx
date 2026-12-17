"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "motion/react";
import {
  ArrowRight,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock,
  Droplets,
  Globe2,
  MapPin,
  Pause,
  Play,
  Route,
  Search,
  ShieldCheck,
  Sparkles,
  X,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useLanguage } from "@/components/shared/LanguageProvider";
import { useAccessibility } from "@/components/accessibility/AccessibilityProvider";
import {
  DEFAULT_HERO_LANGUAGE_CODES,
  MUMBAI_MULTILINGUAL_REPORTS,
  type MumbaiMultilingualReport,
} from "@/data/demo/mumbai-multilingual-reports";
import { cn } from "@/lib/utilities/cn";

export function HeroSection() {
  const { t } = useLanguage();
  const { reducedMotion } = useAccessibility();

  const [selectedCodes, setSelectedCodes] = useState<string[]>([
    ...DEFAULT_HERO_LANGUAGE_CODES,
  ]);
  const [isPlaying, setIsPlaying] = useState<boolean>(true);
  const [userPaused, setUserPaused] = useState<boolean>(false);
  const [explorerOpen, setExplorerOpen] = useState<boolean>(false);
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [rotationOffset, setRotationOffset] = useState<number>(0);

  const activeReports: MumbaiMultilingualReport[] = useMemo(() => {
    return selectedCodes
      .map((code) => MUMBAI_MULTILINGUAL_REPORTS.find((r) => r.code === code))
      .filter((r): r is MumbaiMultilingualReport => Boolean(r));
  }, [selectedCodes]);

  const filteredLanguages = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return MUMBAI_MULTILINGUAL_REPORTS;
    return MUMBAI_MULTILINGUAL_REPORTS.filter(
      (lang) =>
        lang.englishName.toLowerCase().includes(q) ||
        lang.nativeName.toLowerCase().includes(q) ||
        lang.code.toLowerCase().includes(q)
    );
  }, [searchQuery]);

  // Auto-rotate every 7 seconds unless paused, interacting, or reducedMotion is active
  useEffect(() => {
    if (!isPlaying || userPaused || explorerOpen || reducedMotion) {
      return;
    }

    const timer = window.setInterval(() => {
      setRotationOffset((prev) => {
        const next = (prev + 3) % MUMBAI_MULTILINGUAL_REPORTS.length;
        const total = MUMBAI_MULTILINGUAL_REPORTS.length;
        setSelectedCodes([
          MUMBAI_MULTILINGUAL_REPORTS[next % total].code,
          MUMBAI_MULTILINGUAL_REPORTS[(next + 1) % total].code,
          MUMBAI_MULTILINGUAL_REPORTS[(next + 2) % total].code,
        ]);
        return next;
      });
    }, 7000);

    return () => window.clearInterval(timer);
  }, [isPlaying, userPaused, explorerOpen, reducedMotion]);

  const stepRotation = (direction: 1 | -1) => {
    setUserPaused(true);
    setIsPlaying(false);
    const total = MUMBAI_MULTILINGUAL_REPORTS.length;
    const next = (rotationOffset + direction * 3 + total) % total;
    setRotationOffset(next);
    setSelectedCodes([
      MUMBAI_MULTILINGUAL_REPORTS[next % total].code,
      MUMBAI_MULTILINGUAL_REPORTS[(next + 1) % total].code,
      MUMBAI_MULTILINGUAL_REPORTS[(next + 2) % total].code,
    ]);
  };

  const handleSelectLanguage = (code: string) => {
    setUserPaused(true);
    setIsPlaying(false);
    setSelectedCodes((prev) => {
      if (prev.includes(code)) return prev;
      return [code, prev[0], prev[1]];
    });
  };

  const toggleAutoPlay = () => {
    if (reducedMotion) return;
    setUserPaused(false);
    setIsPlaying((prev) => !prev);
  };

  const markerPositions = [
    { cx: 74, cy: 42, labelX: 74, labelY: 24, path: "M74 42 Q165 42 230 76" },
    { cx: 126, cy: 112, labelX: 126, labelY: 136, path: "M126 112 Q180 95 230 76" },
    { cx: 386, cy: 48, labelX: 386, labelY: 28, path: "M386 48 Q310 56 230 76" },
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

      <div className="relative mx-auto max-w-7xl px-4 py-10 sm:px-6 sm:py-14 lg:px-8 lg:py-18">
        <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12 lg:gap-10">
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
                <Route className="h-4 w-4 shrink-0 text-[#0D9488]" />
                <span>{t.hero.trust2}</span>
              </div>
              <div className="flex items-center gap-2 text-xs font-medium text-[#0F172A] dark:text-slate-200">
                <CheckCircle2 className="h-4 w-4 shrink-0 text-[#059669]" />
                <span>{t.hero.trust3}</span>
              </div>
            </div>
          </div>

          {/* Right Column: Mumbai Civic Grid + 23-Language Explorer */}
          <div className="lg:col-span-6">
            <div
              className="relative rounded-2xl border border-[#E2E8F0] dark:border-[#1E324D] bg-white dark:bg-[#0F1D30] p-4 sm:p-5 shadow-[0_12px_36px_-12px_rgba(11,31,58,0.12)] dark:shadow-[0_12px_36px_-12px_rgba(0,0,0,0.5)]"
              onMouseEnter={() => setUserPaused(true)}
              onMouseLeave={() => {
                if (isPlaying) setUserPaused(false);
              }}
            >
              {/* Top Bar */}
              <div className="flex flex-wrap items-center justify-between gap-2 pb-3 mb-3 border-b border-[#E2E8F0] dark:border-[#1E324D]">
                <div className="flex items-center gap-2">
                  <span className="h-2.5 w-2.5 rounded-full bg-[#2563EB]" />
                  <span className="text-xs font-semibold text-[#0B1F3A] dark:text-slate-200">
                    Mumbai Civic Grid
                  </span>
                  <span className="text-[11px] text-[#64748B] dark:text-slate-400">
                    • Powai
                  </span>
                </div>
                <Badge variant="demo" className="text-[11px] py-0.5 px-2.5">
                  {t.hero.demoLabel}
                </Badge>
              </div>

              {/* Compact 23-Language Explorer Controls */}
              <div className="mb-3 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#E2E8F0] dark:border-[#1E324D] bg-[#F8FAFC] dark:bg-[#0B1626] px-3 py-2">
                <button
                  type="button"
                  onClick={() => {
                    setExplorerOpen((o) => !o);
                    setUserPaused(true);
                  }}
                  onFocus={() => setUserPaused(true)}
                  aria-expanded={explorerOpen}
                  aria-controls="language-explorer-panel"
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#2563EB] dark:text-blue-400 hover:underline cursor-pointer"
                >
                  <Globe2 className="h-3.5 w-3.5" />
                  <span>Explore 23 Languages</span>
                </button>

                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => stepRotation(-1)}
                    aria-label="Previous 3 languages"
                    className="inline-flex h-7 w-7 items-center justify-center rounded-md border border-[#E2E8F0] dark:border-[#1E324D] bg-white dark:bg-[#0F1D30] text-[#475569] dark:text-slate-300 hover:text-[#0B1F3A] dark:hover:text-white cursor-pointer"
                  >
                    <ChevronLeft className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={toggleAutoPlay}
                    disabled={reducedMotion}
                    aria-label={isPlaying && !userPaused ? "Pause language rotation" : "Play language rotation"}
                    className="inline-flex h-7 items-center gap-1 rounded-md border border-[#E2E8F0] dark:border-[#1E324D] bg-white dark:bg-[#0F1D30] px-2 text-[11px] font-medium text-[#0F172A] dark:text-slate-200 disabled:opacity-50 cursor-pointer"
                  >
                    {isPlaying && !userPaused && !reducedMotion ? (
                      <>
                        <Pause className="h-3 w-3 text-[#0D9488]" />
                        <span>Pause</span>
                      </>
                    ) : (
                      <>
                        <Play className="h-3 w-3 text-[#2563EB]" />
                        <span>Rotate</span>
                      </>
                    )}
                  </button>
                  <button
                    type="button"
                    onClick={() => stepRotation(1)}
                    aria-label="Next 3 languages"
                    className="inline-flex h-7 w-7 items-center justify-center rounded-md border border-[#E2E8F0] dark:border-[#1E324D] bg-white dark:bg-[#0F1D30] text-[#475569] dark:text-slate-300 hover:text-[#0B1F3A] dark:hover:text-white cursor-pointer"
                  >
                    <ChevronRight className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>

              {/* Searchable 23-Language Picker Drawer */}
              {explorerOpen && (
                <div
                  id="language-explorer-panel"
                  role="region"
                  aria-label="Language explorer"
                  onKeyDown={(e) => {
                    if (e.key === "Escape") {
                      setExplorerOpen(false);
                    }
                  }}
                  className="mb-3 rounded-xl border border-[#2563EB]/30 bg-white dark:bg-[#0B1626] p-3 shadow-md"
                >
                  <div className="flex items-center justify-between gap-2 mb-2">
                    <div className="relative flex-1">
                      <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-slate-400" />
                      <input
                        type="text"
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        onFocus={() => setUserPaused(true)}
                        placeholder="Search 22 Indian languages + English..."
                        aria-label="Search demonstration languages"
                        className="h-8 w-full rounded-lg border border-[#E2E8F0] dark:border-[#1E324D] bg-[#F8FAFC] dark:bg-[#0F1D30] pl-8 pr-3 text-xs text-[#0F172A] dark:text-white focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
                      />
                    </div>
                    <button
                      type="button"
                      onClick={() => setExplorerOpen(false)}
                      aria-label="Close language explorer"
                      className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[#E2E8F0] dark:border-[#1E324D] text-slate-500 hover:text-slate-800 dark:hover:text-white cursor-pointer"
                    >
                      <X className="h-3.5 w-3.5" />
                    </button>
                  </div>
                  <div className="grid max-h-40 grid-cols-2 gap-1.5 overflow-y-auto sm:grid-cols-3">
                    {filteredLanguages.map((lang) => {
                      const active = selectedCodes.includes(lang.code);
                      return (
                        <button
                          key={lang.code}
                          type="button"
                          aria-pressed={active}
                          onClick={() => handleSelectLanguage(lang.code)}
                          className={cn(
                            "flex items-center justify-between rounded-lg border px-2.5 py-1.5 text-left text-xs transition-colors cursor-pointer",
                            active
                              ? "border-[#2563EB] bg-blue-50 dark:bg-blue-950/60 text-[#1D4ED8] dark:text-blue-300 font-semibold"
                              : "border-[#E2E8F0] dark:border-[#1E324D] text-[#0F172A] dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-[#15253C]"
                          )}
                        >
                          <span className="truncate">{lang.nativeName}</span>
                          <span className="ml-1 shrink-0 text-[10px] text-slate-400">
                            {lang.englishName}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Vector Neighbourhood Map of Powai, Mumbai */}
              <div className="relative mb-3.5 overflow-hidden rounded-xl border border-[#E2E8F0] dark:border-[#1E324D] bg-[#F8FAFC] dark:bg-[#091526] p-3">
                <svg
                  viewBox="0 0 460 150"
                  className="w-full h-auto"
                  role="img"
                  aria-label="Stylised neighbourhood map of Powai, Mumbai showing three multilingual reports converging into one shared water supply incident"
                >
                  <title>Mumbai Civic Grid — Powai, Mumbai</title>
                  {/* Subtle neighbourhood streets & Powai lake contour */}
                  <g className="stroke-slate-200 dark:stroke-[#1E324D]" strokeWidth="1.5">
                    <path d="M10 38 H450" />
                    <path d="M10 92 H450" />
                    <path d="M85 10 V140" />
                    <path d="M210 10 V140" />
                    <path d="M350 10 V140" />
                    <path d="M20 130 L170 20" strokeDasharray="4 4" />
                  </g>

                  {activeReports.slice(0, 3).map((report, idx) => {
                    const pos = markerPositions[idx];
                    return (
                      <g key={report.code}>
                        <motion.path
                          d={pos.path}
                          fill="none"
                          stroke={report.color}
                          strokeWidth="2"
                          strokeDasharray="5 4"
                          initial={reducedMotion ? false : { pathLength: 0.25, opacity: 0.5 }}
                          animate={reducedMotion ? undefined : { pathLength: 1, opacity: 1 }}
                          transition={{
                            duration: 1.2 + idx * 0.15,
                            repeat: Infinity,
                            repeatType: "reverse",
                            ease: "easeInOut",
                          }}
                        />
                        <circle cx={pos.cx} cy={pos.cy} r="7" fill={report.color} />
                        <circle
                          cx={pos.cx}
                          cy={pos.cy}
                          r="12"
                          fill={report.color}
                          fillOpacity="0.18"
                        />
                        <text
                          x={pos.labelX}
                          y={pos.labelY}
                          textAnchor="middle"
                          fontSize="10"
                          fontWeight="600"
                          className="fill-[#0B1F3A] dark:fill-slate-200"
                        >
                          {report.nativeName}
                        </text>
                      </g>
                    );
                  })}

                  {/* Central Shared Incident Hub */}
                  <circle
                    cx="230"
                    cy="76"
                    r="18"
                    fill="#0B1F3A"
                    className="stroke-[#2563EB]"
                    strokeWidth="2.5"
                  />
                  <circle cx="230" cy="76" r="6" fill="#14B8A6" />
                </svg>
              </div>

              {/* Three Multilingual Complaint Cards */}
              <div className="sr-only" aria-live="polite">
                Showing sample reports in{" "}
                {activeReports.map((r) => r.englishName).join(", ")}.
              </div>
              <div className="space-y-2.5 mb-3.5 min-h-[178px]">
                <AnimatePresence mode="popLayout">
                  {activeReports.slice(0, 3).map((item) => (
                    <motion.div
                      key={item.code}
                      layout={!reducedMotion}
                      initial={reducedMotion ? false : { opacity: 0, y: 6 }}
                      animate={reducedMotion ? undefined : { opacity: 1, y: 0 }}
                      exit={reducedMotion ? undefined : { opacity: 0, y: -6 }}
                      transition={{ duration: 0.25 }}
                      className="flex items-start justify-between gap-3 rounded-xl border border-[#E2E8F0] dark:border-[#1E324D] bg-[#F8FAFC] dark:bg-[#0B1626] p-3"
                    >
                      <div className="flex items-start gap-2.5 min-w-0 flex-1">
                        <span
                          className="mt-1.5 h-2 w-2 shrink-0 rounded-full"
                          style={{ backgroundColor: item.color }}
                        />
                        <p
                          dir={item.dir}
                          lang={item.code}
                          className={cn(
                            "text-xs sm:text-sm font-medium text-[#0F172A] dark:text-slate-100 leading-snug w-full",
                            item.dir === "rtl" && "text-right"
                          )}
                        >
                          {item.text}
                        </p>
                      </div>
                      <span
                        title={item.englishName}
                        className="shrink-0 rounded-md border border-[#E2E8F0] dark:border-[#1E324D] bg-white dark:bg-[#0F1D30] px-2 py-0.5 text-[11px] font-semibold text-[#0B1F3A] dark:text-slate-200"
                      >
                        {item.nativeName}
                      </span>
                    </motion.div>
                  ))}
                </AnimatePresence>
              </div>

              {/* Consistent Shared Incident Card */}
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
                      <div className="flex flex-wrap items-center gap-3 text-xs text-[#475569] dark:text-slate-300">
                        <span className="inline-flex items-center gap-1">
                          <MapPin className="h-3 w-3 text-[#0D9488]" />
                          {t.hero.sharedIncidentLocation}
                        </span>
                        <span className="inline-flex items-center gap-1">
                          <Clock className="h-3 w-3 text-[#2563EB]" />
                          {t.hero.sharedIncidentDuration}
                        </span>
                      </div>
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

              <p className="mt-2.5 text-[11px] text-center text-[#64748B] dark:text-slate-400">
                {t.hero.demoCaption}
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
