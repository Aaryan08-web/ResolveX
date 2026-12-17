import Link from "next/link";
import { BarChart3, FlaskConical } from "lucide-react";
import { Navbar } from "@/components/navigation/Navbar";
import { Footer } from "@/components/navigation/Footer";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { EvaluationWorkbench } from "@/components/evaluation/EvaluationWorkbench";

const EVALUATION_MODULES = [
  "Semantic Search Playground",
  "Keyword Search vs Param 2",
  "Cross-Language Matching",
  "Duplicate Detection Testing",
  "Department Classification Evaluation",
  "Embedding Dimension Comparison (2048 / 1024 / 512 / 256)",
  "Performance Metrics",
  "Model Usage Transparency",
];

export default function EvaluationPage() {
  return (
    <div className="flex min-h-screen flex-col">
      <Navbar />
      <main className="flex-1 bg-[#F8FAFC] dark:bg-[#07111F] py-12 sm:py-16">
        <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8 space-y-8">
          <div className="space-y-3">
            <Badge variant="primary">
              <FlaskConical className="h-3.5 w-3.5" />
              <span>Phase 3 &amp; Phase 8 Benchmark Suite</span>
            </Badge>
            <h1 className="section-heading font-bold text-[#0B1F3A] dark:text-white">
              Model Evaluation &amp; Transparency
            </h1>
            <p className="text-base text-[#475569] dark:text-slate-300">
              No synthetic or fabricated evaluation scores are displayed. Live measurements are recorded only when BharatGen Param 2 Embedding 1B API credentials and endpoint URL are configured on the server.
            </p>
          </div>

          <EvaluationWorkbench />

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            {EVALUATION_MODULES.map((mod) => (
              <div
                key={mod}
                className="flex items-center justify-between rounded-xl border border-[#E2E8F0] dark:border-[#1E324D] bg-white dark:bg-[#0F1D30] p-4"
              >
                <div className="flex items-center gap-3">
                  <BarChart3 className="h-4 w-4 text-[#2563EB]" />
                  <span className="text-sm font-semibold text-[#0B1F3A] dark:text-white">
                    {mod}
                  </span>
                </div>
                <Badge variant="default" className="text-[10px]">
                  Phase 3 / 8
                </Badge>
              </div>
            ))}
          </div>

          <Link href="/demo">
            <Button variant="outline">Open Illustrative Demo</Button>
          </Link>
        </div>
      </main>
      <Footer />
    </div>
  );
}
