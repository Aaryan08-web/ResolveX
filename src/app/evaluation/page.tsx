import Link from "next/link";
import { FlaskConical } from "lucide-react";
import { Navbar } from "@/components/navigation/Navbar";
import { Footer } from "@/components/navigation/Footer";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { EvaluationWorkbench } from "@/components/evaluation/EvaluationWorkbench";

export default function EvaluationPage() {
  return (
    <div className="flex min-h-screen flex-col">
      <Navbar />
      <main className="flex-1 bg-[#F8FAFC] dark:bg-[#07111F] py-12 sm:py-16">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 space-y-8">
          <div className="space-y-3">
            <Badge variant="primary">
              <FlaskConical className="h-3.5 w-3.5" />
              <span>BharatGen Param 2 Embedding 1B • Evaluation &amp; Transparency</span>
            </Badge>
            <h1 className="section-heading font-bold text-[#0B1F3A] dark:text-white">
              Model Evaluation &amp; Benchmark Explorer
            </h1>
            <p className="text-base text-[#475569] dark:text-slate-300 max-w-3xl">
              Every metric below is read directly from our committed evaluation artifacts (<code className="font-mono text-xs">evaluation/actual_results.json</code> and <code className="font-mono text-xs">evaluation/test_queries.json</code>), measured against the official BharatGen <code className="font-mono text-xs">param2-embedding</code> endpoint.
            </p>
          </div>

          <EvaluationWorkbench />

          <div className="flex flex-wrap gap-3">
            <Link href="/demo">
              <Button variant="outline">Open Guided Judge Demo</Button>
            </Link>
            <Link href="/technology">
              <Button variant="ghost">Architecture Overview</Button>
            </Link>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}
