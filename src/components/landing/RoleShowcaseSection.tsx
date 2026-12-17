"use client";

import { useState } from "react";
import {
  AlertTriangle,
  BarChart3,
  CheckCircle2,
  ClipboardList,
  Inbox,
  MapPin,
  PlusCircle,
  Shield,
  Users,
} from "lucide-react";
import { useLanguage } from "@/components/shared/LanguageProvider";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utilities/cn";

export function RoleShowcaseSection() {
  const { t } = useLanguage();
  const [activeTab, setActiveTab] = useState<"citizen" | "authority">("citizen");

  return (
    <section className="py-16 sm:py-24 bg-white dark:bg-[#0B1626] border-b border-[#E2E8F0] dark:border-[#1E324D]">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between mb-10">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold uppercase tracking-wider text-[#2563EB] dark:text-blue-400">
              {t.showcase.eyebrow}
            </p>
            <h2 className="section-heading mt-2 font-bold text-[#0B1F3A] dark:text-white">
              {t.showcase.heading}
            </h2>
            <p className="mt-3 text-base text-[#475569] dark:text-slate-300">
              {t.showcase.description}
            </p>
          </div>
          <Badge variant="demo">{t.showcase.previewBadge}</Badge>
        </div>

        {/* Role Tabs */}
        <div
          role="tablist"
          aria-label="Portal experience preview"
          className="inline-flex rounded-xl border border-[#E2E8F0] dark:border-[#1E324D] bg-[#F8FAFC] dark:bg-[#0F1D30] p-1 mb-6"
        >
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === "citizen"}
            onClick={() => setActiveTab("citizen")}
            className={cn(
              "rounded-lg px-5 py-2.5 text-sm font-semibold transition-all cursor-pointer",
              activeTab === "citizen"
                ? "bg-[#2563EB] text-white shadow-xs"
                : "text-[#475569] dark:text-slate-300 hover:text-[#0B1F3A] dark:hover:text-white"
            )}
          >
            {t.showcase.citizenTab}
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === "authority"}
            onClick={() => setActiveTab("authority")}
            className={cn(
              "rounded-lg px-5 py-2.5 text-sm font-semibold transition-all cursor-pointer",
              activeTab === "authority"
                ? "bg-[#0B1F3A] dark:bg-[#0D9488] text-white shadow-xs"
                : "text-[#475569] dark:text-slate-300 hover:text-[#0B1F3A] dark:hover:text-white"
            )}
          >
            {t.showcase.authorityTab}
          </button>
        </div>

        {/* Dashboard Preview Frame */}
        <div className="rounded-2xl border border-[#E2E8F0] dark:border-[#1E324D] bg-[#F8FAFC] dark:bg-[#07111F] p-5 sm:p-8 shadow-sm">
          {activeTab === "citizen" ? (
            <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
              <div className="rounded-xl border border-[#E2E8F0] dark:border-[#1E324D] bg-white dark:bg-[#0F1D30] p-5">
                <div className="flex items-center justify-between mb-3">
                  <span className="text-xs font-semibold uppercase tracking-wider text-[#2563EB]">
                    Quick Action
                  </span>
                  <PlusCircle className="h-4 w-4 text-[#2563EB]" />
                </div>
                <h3 className="font-bold text-[#0B1F3A] dark:text-white">
                  Report an Issue
                </h3>
                <p className="mt-1.5 text-xs text-[#475569] dark:text-slate-300">
                  Submit in English, Hindi, or Marathi with locality and optional photo.
                </p>
              </div>

              <div className="rounded-xl border border-[#E2E8F0] dark:border-[#1E324D] bg-white dark:bg-[#0F1D30] p-5">
                <div className="flex items-center justify-between mb-3">
                  <span className="text-xs font-semibold uppercase tracking-wider text-[#0D9488]">
                    Active Complaints
                  </span>
                  <ClipboardList className="h-4 w-4 text-[#0D9488]" />
                </div>
                <h3 className="font-bold text-[#0B1F3A] dark:text-white">
                  Resolution Timeline
                </h3>
                <p className="mt-1.5 text-xs text-[#475569] dark:text-slate-300">
                  Track routing, department acknowledgment, and verification status.
                </p>
              </div>

              <div className="rounded-xl border border-[#E2E8F0] dark:border-[#1E324D] bg-white dark:bg-[#0F1D30] p-5">
                <div className="flex items-center justify-between mb-3">
                  <span className="text-xs font-semibold uppercase tracking-wider text-[#F59E0B]">
                    Nearby Issues
                  </span>
                  <MapPin className="h-4 w-4 text-[#F59E0B]" />
                </div>
                <h3 className="font-bold text-[#0B1F3A] dark:text-white">
                  Community Confirmations
                </h3>
                <p className="mt-1.5 text-xs text-[#475569] dark:text-slate-300">
                  Confirm shared incidents in your neighbourhood without duplicate effort.
                </p>
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {[
                { icon: Inbox, title: "Complaint Inbox", desc: "Multilingual reports routed with primary & secondary department suggestions." },
                { icon: Users, title: "Incident Groups", desc: "Clustered reports showing unique participating citizens and duration." },
                { icon: AlertTriangle, title: "Priority Queue", desc: "Transparent, overrideable scoring with emergency safety prioritization." },
                { icon: MapPin, title: "Geographic Overview", desc: "Ward & locality hotspots with privacy-preserving aggregation." },
                { icon: CheckCircle2, title: "Resolution Memory", desc: "Historical verified actions retrieved for similar incoming problems." },
                { icon: BarChart3, title: "Department Analytics", desc: "Resolution timelines, recurrence flags, and emerging trend alerts." },
              ].map((card) => (
                <div
                  key={card.title}
                  className="rounded-xl border border-[#E2E8F0] dark:border-[#1E324D] bg-white dark:bg-[#0F1D30] p-5"
                >
                  <div className="flex items-center gap-2.5 mb-2.5">
                    <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#0B1F3A] dark:bg-[#15253C] text-white">
                      <card.icon className="h-4 w-4 text-[#2DD4BF]" />
                    </div>
                    <h3 className="font-bold text-sm text-[#0B1F3A] dark:text-white">
                      {card.title}
                    </h3>
                  </div>
                  <p className="text-xs leading-relaxed text-[#475569] dark:text-slate-300">
                    {card.desc}
                  </p>
                </div>
              ))}
            </div>
          )}

          <div className="mt-5 flex items-center justify-between text-xs text-[#64748B] dark:text-slate-400">
            <span className="inline-flex items-center gap-1.5">
              <Shield className="h-3.5 w-3.5 text-[#0D9488]" />
              Role-based access control enforced on backend routes
            </span>
            <span>Illustrative interface preview</span>
          </div>
        </div>
      </div>
    </section>
  );
}
