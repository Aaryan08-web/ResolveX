"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Globe,
  Menu,
  Moon,
  Sun,
  X,
  ChevronDown,
  ArrowRight,
} from "lucide-react";
import { ResolveXLogo } from "@/components/brand";
import { Button } from "@/components/ui/button";
import { useTheme } from "@/components/shared/ThemeProvider";
import {
  LOCALE_LABELS,
  useLanguage,
  type Locale,
} from "@/components/shared/LanguageProvider";
import { cn } from "@/lib/utilities/cn";

export function Navbar() {
  const { t, locale, setLocale } = useLanguage();
  const { resolvedTheme, toggleTheme } = useTheme();
  const pathname = usePathname();
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [langMenuOpen, setLangMenuOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setMobileOpen(false);
        setLangMenuOpen(false);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  const isHome = pathname === "/";

  const navLinks = [
    { label: t.nav.home, href: isHome ? "#home" : "/" },
    { label: t.nav.howItWorks, href: isHome ? "#how-it-works" : "/#how-it-works" },
    { label: t.nav.features, href: isHome ? "#features" : "/#features" },
    {
      label: t.nav.civicIntelligence,
      href: isHome ? "#civic-intelligence" : "/#civic-intelligence",
    },
    { label: t.nav.about, href: "/about" },
  ];

  const locales: Locale[] = ["en", "hi", "mr"];

  return (
    <header
      className={cn(
        "sticky top-0 z-50 w-full transition-all duration-200",
        scrolled
          ? "border-b border-[#E2E8F0] dark:border-[#1E324D] bg-white/90 dark:bg-[#07111F]/90 backdrop-blur-md shadow-[0_1px_3px_rgba(11,31,58,0.05)]"
          : "border-b border-transparent bg-[#F8FAFC]/80 dark:bg-[#07111F]/80 backdrop-blur-sm"
      )}
    >
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <Link
          href="/"
          className="flex items-center rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2563EB]"
          aria-label="ResolveX Home"
        >
          <ResolveXLogo size="md" />
        </Link>

        {/* Center Navigation */}
        <nav
          aria-label="Primary navigation"
          className="hidden lg:flex items-center gap-1"
        >
          {navLinks.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="rounded-lg px-3 py-2 text-sm font-medium text-[#475569] dark:text-slate-300 transition-colors hover:bg-slate-100 dark:hover:bg-[#0F1D30] hover:text-[#0B1F3A] dark:hover:text-white"
            >
              {item.label}
            </Link>
          ))}
        </nav>

        {/* Right Controls */}
        <div className="hidden lg:flex items-center gap-2.5">
          {/* Language Switcher */}
          <div className="relative">
            <button
              type="button"
              onClick={() => setLangMenuOpen((prev) => !prev)}
              aria-expanded={langMenuOpen}
              aria-haspopup="listbox"
              aria-label={t.nav.language}
              className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-[#E2E8F0] dark:border-[#1E324D] bg-white dark:bg-[#0F1D30] px-3 text-xs font-medium text-[#0F172A] dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-[#15253C] transition-colors cursor-pointer"
            >
              <Globe className="h-3.5 w-3.5 text-[#2563EB] dark:text-blue-400" />
              <span>{LOCALE_LABELS[locale].native}</span>
              <ChevronDown className="h-3.5 w-3.5 opacity-60" />
            </button>

            {langMenuOpen && (
              <div
                role="listbox"
                aria-label={t.nav.language}
                className="absolute right-0 mt-2 w-40 rounded-xl border border-[#E2E8F0] dark:border-[#1E324D] bg-white dark:bg-[#0F1D30] p-1 shadow-lg"
              >
                {locales.map((code) => (
                  <button
                    key={code}
                    type="button"
                    role="option"
                    aria-selected={locale === code}
                    onClick={() => {
                      setLocale(code);
                      setLangMenuOpen(false);
                    }}
                    className={cn(
                      "flex w-full items-center justify-between rounded-lg px-3 py-2 text-left text-sm transition-colors cursor-pointer",
                      locale === code
                        ? "bg-blue-50 dark:bg-blue-950/60 font-semibold text-[#1D4ED8] dark:text-blue-300"
                        : "text-[#0F172A] dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-[#15253C]"
                    )}
                  >
                    <span>{LOCALE_LABELS[code].native}</span>
                    <span className="text-[11px] text-slate-400 uppercase">
                      {code}
                    </span>
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Theme Toggle */}
          <button
            type="button"
            onClick={toggleTheme}
            aria-label={t.nav.theme}
            className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-[#E2E8F0] dark:border-[#1E324D] bg-white dark:bg-[#0F1D30] text-[#475569] dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-[#15253C] transition-colors cursor-pointer"
          >
            {resolvedTheme === "dark" ? (
              <Sun className="h-4 w-4 text-amber-400" />
            ) : (
              <Moon className="h-4 w-4 text-[#0B1F3A]" />
            )}
          </button>

          <Link href="/login">
            <Button variant="ghost" size="sm">
              Citizen Login
            </Button>
          </Link>

          <Link href="/authority/login">
            <Button variant="outline" size="sm">
              Gov Login
            </Button>
          </Link>

          <Link href="/report">
            <Button variant="primary" size="sm">
              {t.nav.reportIssue}
              <ArrowRight className="h-3.5 w-3.5" />
            </Button>
          </Link>
        </div>

        {/* Mobile Controls */}
        <div className="flex lg:hidden items-center gap-2">
          <button
            type="button"
            onClick={toggleTheme}
            aria-label={t.nav.theme}
            className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-[#E2E8F0] dark:border-[#1E324D] bg-white dark:bg-[#0F1D30] text-[#475569] dark:text-slate-300 cursor-pointer"
          >
            {resolvedTheme === "dark" ? (
              <Sun className="h-4 w-4 text-amber-400" />
            ) : (
              <Moon className="h-4 w-4" />
            )}
          </button>
          <button
            type="button"
            onClick={() => setMobileOpen(true)}
            aria-label={t.nav.menu}
            aria-expanded={mobileOpen}
            className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-[#E2E8F0] dark:border-[#1E324D] bg-white dark:bg-[#0F1D30] text-[#0F172A] dark:text-white cursor-pointer"
          >
            <Menu className="h-5 w-5" />
          </button>
        </div>
      </div>

      {/* Mobile Slide-Out Menu */}
      {mobileOpen && (
        <div
          className="fixed inset-0 z-50 lg:hidden"
          role="dialog"
          aria-modal="true"
          aria-label="Mobile navigation"
        >
          <div
            className="fixed inset-0 bg-[#0B1F3A]/40 backdrop-blur-xs"
            onClick={() => setMobileOpen(false)}
          />
          <div className="fixed inset-y-0 right-0 flex w-full max-w-xs flex-col border-l border-[#E2E8F0] dark:border-[#1E324D] bg-white dark:bg-[#07111F] p-6 shadow-xl">
            <div className="flex items-center justify-between pb-6 border-b border-[#E2E8F0] dark:border-[#1E324D]">
              <ResolveXLogo size="sm" />
              <button
                type="button"
                onClick={() => setMobileOpen(false)}
                aria-label="Close navigation menu"
                className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-[#E2E8F0] dark:border-[#1E324D] text-[#475569] dark:text-slate-300 cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <nav className="mt-6 flex flex-col gap-1">
              {navLinks.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setMobileOpen(false)}
                  className="rounded-lg px-3 py-2.5 text-base font-medium text-[#0F172A] dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-[#0F1D30]"
                >
                  {item.label}
                </Link>
              ))}
            </nav>

            <div className="mt-6 pt-6 border-t border-[#E2E8F0] dark:border-[#1E324D]">
              <p className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-2.5">
                {t.nav.language}
              </p>
              <div className="grid grid-cols-3 gap-2">
                {locales.map((code) => (
                  <button
                    key={code}
                    type="button"
                    onClick={() => setLocale(code)}
                    className={cn(
                      "rounded-lg border px-2 py-2 text-xs font-medium transition-colors cursor-pointer",
                      locale === code
                        ? "border-[#2563EB] bg-blue-50 dark:bg-blue-950/60 text-[#1D4ED8] dark:text-blue-300"
                        : "border-[#E2E8F0] dark:border-[#1E324D] text-[#475569] dark:text-slate-300"
                    )}
                  >
                    {LOCALE_LABELS[code].native}
                  </button>
                ))}
              </div>
            </div>

            <div className="mt-auto flex flex-col gap-2.5 pt-6">
              <Link href="/login" onClick={() => setMobileOpen(false)}>
                <Button variant="outline" className="w-full">
                  Citizen Login
                </Button>
              </Link>
              <Link href="/authority/login" onClick={() => setMobileOpen(false)}>
                <Button variant="outline" className="w-full">
                  Government Login
                </Button>
              </Link>
              <Link href="/report" onClick={() => setMobileOpen(false)}>
                <Button variant="primary" className="w-full">
                  {t.nav.reportIssue}
                </Button>
              </Link>
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
