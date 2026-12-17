"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowRight, Cpu } from "lucide-react";
import { useLanguage } from "@/components/shared/LanguageProvider";
import { Button } from "@/components/ui/button";

const NODE_COORDS = [
  { x: 110, y: 62 },
  { x: 370, y: 62 },
  { x: 65, y: 165 },
  { x: 415, y: 165 },
  { x: 115, y: 268 },
  { x: 365, y: 268 },
];

export function CivicIntelligenceSection() {
  const { t } = useLanguage();
  const [activeIndex, setActiveIndex] = useState<number>(0);

  return (
    <section
      id="civic-intelligence"
      className="bg-[#0B1F3A] dark:bg-[#050D1A] py-16 sm:py-24 text-white"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12">
          <div className="lg:col-span-5 space-y-5">
            <span className="inline-flex items-center gap-2 rounded-full border border-blue-400/30 bg-blue-500/10 px-3.5 py-1 text-xs font-semibold text-blue-300">
              <Cpu className="h-3.5 w-3.5 text-[#F59E0B]" />
              {t.intelligence.eyebrow}
            </span>
            <h2 className="section-heading font-bold text-white">
              {t.intelligence.heading}
            </h2>
            <p className="text-base leading-relaxed text-slate-300">
              {t.intelligence.description}
            </p>
            <div className="pt-2">
              <Link href="/technology">
                <Button
                  variant="secondary"
                  size="lg"
                  className="bg-[#0D9488] hover:bg-[#0F766E] text-white"
                >
                  {t.intelligence.cta}
                  <ArrowRight className="h-4 w-4" />
                </Button>
              </Link>
            </div>
          </div>

          <div className="lg:col-span-7">
            <div className="rounded-2xl border border-slate-700/70 bg-[#0F2647]/80 p-4 sm:p-6">
              <svg
                viewBox="0 0 480 330"
                className="w-full h-auto"
                role="img"
                aria-label={t.intelligence.accessibleAlt}
              >
                {/* Radial connection lines */}
                {NODE_COORDS.map((coord, idx) => {
                  const isActive = activeIndex === idx;
                  return (
                    <line
                      key={idx}
                      x1="240"
                      y1="165"
                      x2={coord.x}
                      y2={coord.y}
                      stroke={isActive ? "#2DD4BF" : "#334155"}
                      strokeWidth={isActive ? "2.5" : "1.5"}
                      strokeDasharray={isActive ? "none" : "4 4"}
                    />
                  );
                })}

                {/* Central Node: Param 2 Embedding */}
                <g>
                  <circle
                    cx="240"
                    cy="165"
                    r="54"
                    fill="#07111F"
                    stroke="#2563EB"
                    strokeWidth="2.5"
                  />
                  <circle
                    cx="240"
                    cy="165"
                    r="44"
                    fill="none"
                    stroke="#0D9488"
                    strokeOpacity="0.45"
                    strokeWidth="1.2"
                  />
                  <text
                    x="240"
                    y="156"
                    textAnchor="middle"
                    fill="#F8FAFC"
                    fontSize="12"
                    fontWeight="700"
                  >
                    Param 2
                  </text>
                  <text
                    x="240"
                    y="173"
                    textAnchor="middle"
                    fill="#2DD4BF"
                    fontSize="10.5"
                    fontWeight="600"
                  >
                    Embedding 1B
                  </text>
                </g>

                {/* Connected Workflow Nodes */}
                {NODE_COORDS.map((coord, idx) => {
                  const label = t.intelligence.nodes[idx] ?? "";
                  const isActive = activeIndex === idx;
                  return (
                    <g
                      key={label}
                      onMouseEnter={() => setActiveIndex(idx)}
                      onClick={() => setActiveIndex(idx)}
                      className="cursor-pointer"
                    >
                      <rect
                        x={coord.x - 80}
                        y={coord.y - 20}
                        width="160"
                        height="40"
                        rx="10"
                        fill={isActive ? "#1D4ED8" : "#0B1F3A"}
                        stroke={isActive ? "#60A5FA" : "#334155"}
                        strokeWidth="1.5"
                      />
                      <text
                        x={coord.x}
                        y={coord.y + 4}
                        textAnchor="middle"
                        fill="#F8FAFC"
                        fontSize="11"
                        fontWeight="600"
                      >
                        {label}
                      </text>
                    </g>
                  );
                })}
              </svg>
              <p className="sr-only">{t.intelligence.accessibleAlt}</p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
