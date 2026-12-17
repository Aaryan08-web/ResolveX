import { Navbar } from "@/components/navigation/Navbar";
import { Footer } from "@/components/navigation/Footer";

export default function TermsPage() {
  return (
    <div className="flex min-h-screen flex-col">
      <Navbar />
      <main className="flex-1 bg-[#F8FAFC] dark:bg-[#07111F] py-12 sm:py-16">
        <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8 space-y-6">
          <h1 className="section-heading font-bold text-[#0B1F3A] dark:text-white">
            Terms of Use
          </h1>
          <div className="rounded-2xl border border-[#E2E8F0] dark:border-[#1E324D] bg-white dark:bg-[#0F1D30] p-6 space-y-4 text-sm leading-relaxed text-[#475569] dark:text-slate-300">
            <p>
              ResolveX is an independent hackathon prototype created by Team TechSpark for BharatGen Embeddathon 2026 at Techfest, IIT Bombay.
            </p>
            <p>
              ResolveX is not an official government portal. Emergency life-safety situations should always be reported directly to official local emergency services.
            </p>
            <p>
              Illustrative demonstrations use manually prepared sample scenarios and do not represent live municipal records.
            </p>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}
