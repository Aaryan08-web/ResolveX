import Link from "next/link";
import { ArrowRight, Cpu, Lock, Server } from "lucide-react";
import { Navbar } from "@/components/navigation/Navbar";
import { Footer } from "@/components/navigation/Footer";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

export default function TechnologyPage() {
  return (
    <div className="flex min-h-screen flex-col">
      <Navbar />
      <main className="flex-1 bg-[#F8FAFC] dark:bg-[#07111F] py-12 sm:py-16">
        <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8 space-y-10">
          <div className="space-y-4">
            <Badge variant="primary">
              <Cpu className="h-3.5 w-3.5" />
              <span>BharatGen Param 2 Embedding 1B Architecture</span>
            </Badge>
            <h1 className="section-heading font-bold text-[#0B1F3A] dark:text-white">
              Single-Model Semantic Intelligence
            </h1>
            <p className="text-base sm:text-lg leading-relaxed text-[#475569] dark:text-slate-300">
              ResolveX strictly uses BharatGen Param 2 Embedding 1B as its sole AI model. No generative AI, external translation API, reranker, or third-party speech recognition service is integrated.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
            <div className="rounded-2xl border border-[#E2E8F0] dark:border-[#1E324D] bg-white dark:bg-[#0F1D30] p-6 space-y-3">
              <Server className="h-5 w-5 text-[#2563EB]" />
              <h2 className="text-lg font-bold text-[#0B1F3A] dark:text-white">
                Model Reference Characteristics
              </h2>
              <ul className="space-y-2 text-sm text-[#475569] dark:text-slate-300">
                <li>• 1 billion parameter text embedding model</li>
                <li>• Supports English and 22 scheduled Indian languages</li>
                <li>• Up to 2,048 input tokens</li>
                <li>• Dimensions: 2,048 (full) and 1,024 / 512 / 256 (reduced)</li>
              </ul>
            </div>

            <div className="rounded-2xl border border-[#E2E8F0] dark:border-[#1E324D] bg-white dark:bg-[#0F1D30] p-6 space-y-3">
              <Lock className="h-5 w-5 text-[#0D9488]" />
              <h2 className="text-lg font-bold text-[#0B1F3A] dark:text-white">
                Server-Side Boundary & Determinism
              </h2>
              <ul className="space-y-2 text-sm text-[#475569] dark:text-slate-300">
                <li>• Credentials remain strictly server-side in environment variables</li>
                <li>• Pure mathematical cosine similarity utilities with unit tests</li>
                <li>• Deterministic rules for proximity, time windows, and priority</li>
                <li>• Clear configuration errors when API credentials are absent</li>
              </ul>
            </div>
          </div>

          <div className="flex flex-wrap gap-3">
            <Link href="/evaluation">
              <Button variant="primary">
                View Evaluation Hub
                <ArrowRight className="h-4 w-4" />
              </Button>
            </Link>
            <Link href="/demo">
              <Button variant="outline">Explore Illustrative Demo</Button>
            </Link>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}
