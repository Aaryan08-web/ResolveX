"use client";

import Link from "next/link";
import type { ReactNode } from "react";
import { ArrowLeft, Globe2, ShieldCheck } from "lucide-react";
import { ResolveXLogo } from "@/components/brand";
import { Badge } from "@/components/ui/badge";

interface AuthSplitLayoutProps {
  children: ReactNode;
  variant?: "citizen" | "authority";
}

export function AuthSplitLayout({
  children,
  variant = "citizen",
}: AuthSplitLayoutProps) {
  return (
    <div className="grid min-h-screen grid-cols-1 lg:grid-cols-12 bg-[#F8FAFC] dark:bg-[#07111F]">
      {/* Left Brand Panel */}
      <div className="hidden lg:flex lg:col-span-5 flex-col justify-between bg-[#0B1F3A] p-10 text-white relative overflow-hidden">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-24 -right-24 h-80 w-80 rounded-full bg-[#0D9488]/20 blur-3xl"
        />
        <div className="relative z-10">
          <Link href="/" className="inline-flex items-center gap-2 text-xs text-slate-300 hover:text-white mb-8">
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>Back to ResolveX Home</span>
          </Link>
          <ResolveXLogo size="lg" inverted showTagline />
          <div className="mt-8 space-y-4">
            <Badge
              variant="teal"
              className="border-teal-400/30 bg-teal-500/10 text-teal-300"
            >
              {variant === "authority"
                ? "Restricted Civic Authority Access"
                : "Multilingual Civic Intelligence"}
            </Badge>
            <h1 className="text-3xl font-bold leading-tight">
              Every Voice Connected. Every Problem Understood.
            </h1>
            <p className="text-sm leading-relaxed text-slate-300">
              {variant === "authority"
                ? "Authority accounts are provisioned through server-side administrative approval. Citizens cannot self-assign authority roles."
                : "Report public infrastructure issues in English, Hindi, or Marathi and follow transparent resolution progress."}
            </p>
          </div>
        </div>

        {/* Multilingual Civic Example Card */}
        <div className="relative z-10 space-y-3 rounded-2xl border border-slate-700/70 bg-[#0F2647]/80 p-5">
          <div className="flex items-center justify-between text-xs text-slate-300">
            <span className="inline-flex items-center gap-1.5 font-semibold text-teal-300">
              <Globe2 className="h-3.5 w-3.5" />
              Multilingual Reporting Example
            </span>
            <span>Illustrative</span>
          </div>
          <div className="space-y-2 text-xs">
            <p className="rounded-lg bg-[#0B1F3A] px-3 py-2 text-slate-200">
              “Streetlight near Chakala Metro has been dark for 3 nights.”
            </p>
            <p className="rounded-lg bg-[#0B1F3A] px-3 py-2 text-slate-200">
              “चकाला मेट्रो के पास स्ट्रीटलाइट 3 रातों से बंद है।”
            </p>
            <p className="rounded-lg bg-[#0B1F3A] px-3 py-2 text-slate-200">
              “चकाला मेट्रोजवळचे पथदिवे 3 रात्रीपासून बंद आहेत.”
            </p>
          </div>
          <div className="flex items-center gap-2 pt-1 text-[11px] text-slate-400">
            <ShieldCheck className="h-3.5 w-3.5 text-[#F59E0B]" />
            <span>Independent hackathon prototype • Team TechSpark</span>
          </div>
        </div>
      </div>

      {/* Right Form Panel */}
      <div className="lg:col-span-7 flex flex-col justify-center px-4 py-10 sm:px-8 lg:px-16">
        <div className="mx-auto w-full max-w-md">
          <div className="mb-8 flex items-center justify-between lg:hidden">
            <Link href="/">
              <ResolveXLogo size="md" />
            </Link>
            <Link
              href="/"
              className="text-xs font-medium text-[#2563EB] hover:underline"
            >
              Home
            </Link>
          </div>
          {children}
        </div>
      </div>
    </div>
  );
}
