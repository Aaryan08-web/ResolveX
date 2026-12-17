"use client";

import { useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  ArrowRight,
  Building2,
  CheckCircle2,
  Cpu,
  FileText,
  GitMerge,
  History,
  ShieldCheck,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { cn } from "@/lib/utilities/cn";

const STAGES = [
  {
    step: 1,
    title: "Citizen 1 Reports in English (Powai)",
    badge: "Simulated Submission",
    icon: FileText,
    content:
      "“No water supply in Powai for three days.” — Submitted with Powai locality. A unique tracking ID (e.g. RX-2026-000001) is generated, and the private description is never published verbatim as a public incident title.",
  },
  {
    step: 2,
    title: "Citizen 2 Reports in Hindi (Powai)",
    badge: "Simulated Submission",
    icon: FileText,
    content:
      "“पवई में तीन दिनों से पानी नहीं आ रहा है।” — Submitted independently in Devanagari Hindi without needing to know any government department name.",
  },
  {
    step: 3,
    title: "Citizen 3 Reports in Marathi (Powai)",
    badge: "Simulated Submission",
    icon: FileText,
    content:
      "“पवईमध्ये तीन दिवसांपासून पाणी येत नाही.” — Submitted in Marathi from the same Powai neighbourhood.",
  },
  {
    step: 4,
    title: "Param 2 Embedding 1B Semantic Matching",
    badge: "Recorded Param 2 Benchmark",
    icon: Cpu,
    content:
      "BharatGen Param 2 Embedding 1B (2048d) maps all three reports into the same semantic neighborhood. Measured live cosine similarities: EN ↔ HI = 0.9175, EN ↔ MR = 0.9206, HI ↔ MR = 0.9903 (compared to 0.5259–0.5812 for unrelated garbage/streetlight/pothole reports).",
  },
  {
    step: 5,
    title: "Shared Incident Suggestion (With Confirmation)",
    badge: "Simulated Workflow",
    icon: GitMerge,
    content:
      "ResolveX combines semantic alignment (>= 0.78) with locality/proximity and time-window signals to suggest joining the existing Powai Water Supply incident. Citizens choose 'YES, I AM ALSO AFFECTED' or 'CREATE A SEPARATE REPORT'.",
  },
  {
    step: 6,
    title: "Automatic Department Routing",
    badge: "Recorded Param 2 Result",
    icon: Building2,
    content:
      "Cached department vectors route all three complaints to Water Supply Department (EN 0.6903, HI 0.6689, MR 0.6619) with clear margins over secondary departments. Connected coordination hints (Roads / Drainage) are surfaced for authority review.",
  },
  {
    step: 7,
    title: "Authority Action & Historical Resolution Memory",
    badge: "Simulated Authority Stage",
    icon: History,
    content:
      "An authorised Water Supply officer reviews the grouped incident, checks similar past resolutions retrieved via Param 2 vector search, updates status with a citizen-safe public note, and records the verified repair action.",
  },
  {
    step: 8,
    title: "Citizen Resolution Verification",
    badge: "Simulated Verification",
    icon: ShieldCheck,
    content:
      "Participating citizens receive a notification and confirm or dispute the resolution via verify_citizen_resolution(), maintaining an auditable accountability trail.",
  },
];

export function JudgeWalkthrough() {
  const [activeIdx, setActiveIdx] = useState(0);
  const current = STAGES[activeIdx];
  const Icon = current.icon;

  return (
    <Card className="border-[#2563EB]/25">
      <CardHeader className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between border-b border-[#E2E8F0] dark:border-[#1E324D]">
        <div>
          <Badge variant="demo" className="mb-2">
            Replayable Guided Judge Walkthrough — Works Offline / Post-API Expiry
          </Badge>
          <CardTitle className="text-xl">
            End-to-End Civic Intelligence Lifecycle (8 Stages)
          </CardTitle>
        </div>
        <span className="font-mono text-xs font-bold text-[#2563EB]">
          Stage {current.step} / {STAGES.length}
        </span>
      </CardHeader>
      <CardContent className="p-6 space-y-6">
        {/* Stage Pills */}
        <div className="grid grid-cols-4 gap-2 sm:grid-cols-8">
          {STAGES.map((s, idx) => (
            <button
              key={s.step}
              type="button"
              onClick={() => setActiveIdx(idx)}
              className={cn(
                "rounded-lg border py-2 text-xs font-mono font-bold transition-colors cursor-pointer",
                idx === activeIdx
                  ? "border-[#2563EB] bg-[#2563EB] text-white"
                  : idx < activeIdx
                    ? "border-[#0D9488]/40 bg-teal-50 dark:bg-teal-950/30 text-[#0D9488]"
                    : "border-[#E2E8F0] dark:border-[#1E324D] text-[#64748B]"
              )}
            >
              0{s.step}
            </button>
          ))}
        </div>

        {/* Active Stage Card */}
        <div className="rounded-2xl border border-[#E2E8F0] dark:border-[#1E324D] bg-[#F8FAFC] dark:bg-[#0B1626] p-6 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2.5">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#0B1F3A] text-white">
                <Icon className="h-5 w-5 text-[#14B8A6]" />
              </div>
              <h3 className="text-base sm:text-lg font-bold text-[#0B1F3A] dark:text-white">
                {current.title}
              </h3>
            </div>
            <Badge variant={current.badge.includes("Recorded") ? "emerald" : "default"}>
              {current.badge}
            </Badge>
          </div>
          <p className="text-sm leading-relaxed text-[#475569] dark:text-slate-300">
            {current.content}
          </p>
        </div>

        {/* Controls */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex gap-2">
            <Button
              type="button"
              variant="outline"
              size="sm"
              disabled={activeIdx === 0}
              onClick={() => setActiveIdx((i) => i - 1)}
            >
              <ArrowLeft className="h-4 w-4" />
              <span>Previous</span>
            </Button>
            <Button
              type="button"
              variant="primary"
              size="sm"
              disabled={activeIdx === STAGES.length - 1}
              onClick={() => setActiveIdx((i) => i + 1)}
            >
              <span>Next Stage</span>
              <ArrowRight className="h-4 w-4" />
            </Button>
          </div>

          <div className="flex flex-wrap gap-2">
            <Link href="/evaluation">
              <Button variant="ghost" size="sm">
                <CheckCircle2 className="h-4 w-4 text-[#059669]" />
                <span>View 108-Query Benchmark</span>
              </Button>
            </Link>
            <Link href="/login">
              <Button variant="outline" size="sm">
                Try Citizen Sign In
              </Button>
            </Link>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
