import { Navbar } from "@/components/navigation/Navbar";
import { Footer } from "@/components/navigation/Footer";

export default function PrivacyPage() {
  return (
    <div className="flex min-h-screen flex-col">
      <Navbar />
      <main className="flex-1 bg-[#F8FAFC] dark:bg-[#07111F] py-12 sm:py-16">
        <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8 space-y-6">
          <h1 className="section-heading font-bold text-[#0B1F3A] dark:text-white">
            Privacy Architecture
          </h1>
          <div className="rounded-2xl border border-[#E2E8F0] dark:border-[#1E324D] bg-white dark:bg-[#0F1D30] p-6 space-y-4 text-sm leading-relaxed text-[#475569] dark:text-slate-300">
            <p>
              <strong>Phase 1 Status:</strong> In Phase 1, the public website and illustrative demo store only local theme, language, and accessibility preferences in your browser&apos;s localStorage. No personal complaint records are collected or transmitted.
            </p>
            <p>
              <strong>Planned Data Separation (Phase 2+):</strong> Private citizen profile details and contact information will be stored separately from public incident groups, protected by Supabase Row-Level Security (RLS).
            </p>
            <p>
              <strong>Location Privacy:</strong> Public maps are designed to aggregate incidents at the locality level without exposing exact residential coordinates.
            </p>
            <p>
              <strong>API Key Isolation:</strong> BharatGen Param 2 credentials are strictly server-side and never exposed to client browsers.
            </p>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}
