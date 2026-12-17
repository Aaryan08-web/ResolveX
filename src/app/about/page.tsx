import { Navbar } from "@/components/navigation/Navbar";
import { Footer } from "@/components/navigation/Footer";
import { Badge } from "@/components/ui/badge";

export default function AboutPage() {
  return (
    <div className="flex min-h-screen flex-col">
      <Navbar />
      <main className="flex-1 bg-[#F8FAFC] dark:bg-[#07111F] py-12 sm:py-16">
        <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8 space-y-8">
          <div className="space-y-3">
            <Badge variant="primary">BharatGen Embeddathon 2026 • Techfest, IIT Bombay</Badge>
            <h1 className="section-heading font-bold text-[#0B1F3A] dark:text-white">
              About JanSetu
            </h1>
            <p className="text-base sm:text-lg leading-relaxed text-[#475569] dark:text-slate-300">
              JanSetu (“People&apos;s Bridge”) is a multilingual civic intelligence and accountability platform developed by Team TechSpark for Problem Statement 3 (Complaint Routing) at BharatGen Embeddathon 2026, Techfest IIT Bombay.
            </p>
          </div>

          <div className="rounded-2xl border border-[#E2E8F0] dark:border-[#1E324D] bg-white dark:bg-[#0F1D30] p-6 space-y-4 text-sm leading-relaxed text-[#475569] dark:text-slate-300">
            <h2 className="text-lg font-bold text-[#0B1F3A] dark:text-white">
              Independent Prototype Notice
            </h2>
            <p>
              JanSetu is an independent hackathon prototype. It is not an official government application and is not affiliated with or endorsed by any municipal corporation, state government, Government of India, BharatGen, or IIT Bombay.
            </p>
            <p>
              All sample scenarios shown in Phase 1 are explicitly marked as illustrative demonstration data.
            </p>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}
