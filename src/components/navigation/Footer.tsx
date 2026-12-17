"use client";

import Link from "next/link";
import { Globe, Moon, Sun } from "lucide-react";
import { ResolveXLogo } from "@/components/brand";
import { useTheme } from "@/components/shared/ThemeProvider";
import {
  LOCALE_LABELS,
  useLanguage,
  type Locale,
} from "@/components/shared/LanguageProvider";

export function Footer() {
  const { t, locale, setLocale } = useLanguage();
  const { resolvedTheme, toggleTheme } = useTheme();

  const locales: Locale[] = ["en", "hi", "mr"];

  return (
    <footer className="border-t border-[#E2E8F0] dark:border-[#1E324D] bg-white dark:bg-[#07111F]">
      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-2 lg:grid-cols-12">
          <div className="lg:col-span-4 space-y-4">
            <ResolveXLogo size="md" showTagline />
            <p className="max-w-sm text-sm leading-relaxed text-[#475569] dark:text-slate-300">
              {t.footer.mission}
            </p>
            <div className="flex flex-wrap items-center gap-2 pt-2">
              <div className="inline-flex items-center rounded-lg border border-[#E2E8F0] dark:border-[#1E324D] bg-[#F8FAFC] dark:bg-[#0F1D30] p-1">
                <Globe className="mx-1.5 h-3.5 w-3.5 text-[#2563EB]" />
                {locales.map((code) => (
                  <button
                    key={code}
                    type="button"
                    onClick={() => setLocale(code)}
                    className={`rounded-md px-2 py-1 text-xs font-medium transition-colors cursor-pointer ${
                      locale === code
                        ? "bg-white dark:bg-[#1E324D] text-[#0B1F3A] dark:text-white shadow-xs"
                        : "text-[#475569] dark:text-slate-400 hover:text-[#0F172A] dark:hover:text-white"
                    }`}
                  >
                    {LOCALE_LABELS[code].native}
                  </button>
                ))}
              </div>
              <button
                type="button"
                onClick={toggleTheme}
                aria-label={t.nav.theme}
                className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-[#E2E8F0] dark:border-[#1E324D] bg-[#F8FAFC] dark:bg-[#0F1D30] px-2.5 text-xs font-medium text-[#475569] dark:text-slate-300 hover:text-[#0F172A] dark:hover:text-white cursor-pointer"
              >
                {resolvedTheme === "dark" ? (
                  <>
                    <Sun className="h-3.5 w-3.5 text-amber-400" />
                    <span>Light</span>
                  </>
                ) : (
                  <>
                    <Moon className="h-3.5 w-3.5" />
                    <span>Dark</span>
                  </>
                )}
              </button>
            </div>
          </div>

          <div className="lg:col-span-2 space-y-3">
            <h4 className="text-xs font-semibold uppercase tracking-wider text-[#0B1F3A] dark:text-slate-200">
              {t.footer.product}
            </h4>
            <ul className="space-y-2.5 text-sm text-[#475569] dark:text-slate-400">
              <li>
                <Link href="/demo" className="hover:text-[#2563EB] transition-colors">
                  Interactive Demo
                </Link>
              </li>
              <li>
                <Link href="/technology" className="hover:text-[#2563EB] transition-colors">
                  Technology
                </Link>
              </li>
              <li>
                <Link href="/evaluation" className="hover:text-[#2563EB] transition-colors">
                  Model Evaluation
                </Link>
              </li>
              <li>
                <Link href="/about" className="hover:text-[#2563EB] transition-colors">
                  About ResolveX
                </Link>
              </li>
              <li>
                <a
                  href="https://github.com/VedantDevTech/ResolveX"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-[#2563EB] transition-colors"
                >
                  GitHub Repository
                </a>
              </li>
            </ul>
          </div>

          <div className="lg:col-span-2 space-y-3">
            <h4 className="text-xs font-semibold uppercase tracking-wider text-[#0B1F3A] dark:text-slate-200">
              {t.footer.citizens}
            </h4>
            <ul className="space-y-2.5 text-sm text-[#475569] dark:text-slate-400">
              <li>
                <Link href="/report" className="hover:text-[#2563EB] transition-colors">
                  Report an Issue
                </Link>
              </li>
              <li>
                <Link href="/track" className="hover:text-[#2563EB] transition-colors">
                  Track Complaint
                </Link>
              </li>
              <li>
                <Link href="/dashboard" className="hover:text-[#2563EB] transition-colors">
                  Citizen Portal
                </Link>
              </li>
              <li>
                <Link href="/login" className="hover:text-[#2563EB] transition-colors">
                  Citizen Sign In
                </Link>
              </li>
            </ul>
          </div>

          <div className="lg:col-span-2 space-y-3">
            <h4 className="text-xs font-semibold uppercase tracking-wider text-[#0B1F3A] dark:text-slate-200">
              {t.footer.authorities}
            </h4>
            <ul className="space-y-2.5 text-sm text-[#475569] dark:text-slate-400">
              <li>
                <Link href="/authority/login" className="hover:text-[#2563EB] transition-colors">
                  Authority Sign In
                </Link>
              </li>
              <li>
                <Link href="/authority/dashboard" className="hover:text-[#2563EB] transition-colors">
                  Authority Portal
                </Link>
              </li>
              <li>
                <Link href="/authority/incidents" className="hover:text-[#2563EB] transition-colors">
                  Incident Groups
                </Link>
              </li>
              <li>
                <Link href="/authority/resolutions" className="hover:text-[#2563EB] transition-colors">
                  Resolution Memory
                </Link>
              </li>
            </ul>
          </div>

          <div className="lg:col-span-2 space-y-3">
            <h4 className="text-xs font-semibold uppercase tracking-wider text-[#0B1F3A] dark:text-slate-200">
              {t.footer.legal}
            </h4>
            <ul className="space-y-2.5 text-sm text-[#475569] dark:text-slate-400">
              <li>
                <Link href="/privacy" className="hover:text-[#2563EB] transition-colors">
                  Privacy Policy
                </Link>
              </li>
              <li>
                <Link href="/terms" className="hover:text-[#2563EB] transition-colors">
                  Terms of Use
                </Link>
              </li>
              <li>
                <Link href="/accessibility" className="hover:text-[#2563EB] transition-colors">
                  Accessibility
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-12 flex flex-col gap-3 border-t border-[#E2E8F0] dark:border-[#1E324D] pt-8 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-xs text-[#475569] dark:text-slate-400">
            {t.footer.builtBy}
          </p>
          <p className="text-xs font-medium text-[#64748B] dark:text-slate-400">
            {t.footer.prototype}
          </p>
        </div>
      </div>
    </footer>
  );
}
