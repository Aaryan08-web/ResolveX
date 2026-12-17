import { DashboardShell } from "@/components/dashboard/DashboardShell";
import { ModuleFoundationCard } from "@/components/dashboard/ModuleFoundationCard";

export default function CivicKnowledgePage() {
  return (
    <DashboardShell role="citizen" title="Civic Knowledge Search" breadcrumb="Knowledge">
      <ModuleFoundationCard
        phase="Phase 6"
        title="Multilingual Civic Knowledge Search"
        description="Search existing complaints, advisories, and verified historical resolutions across English, Hindi, and Marathi using Param 2 embeddings."
        plannedCapabilities={[
          "Cross-language semantic retrieval of verified resolutions",
          "Source-backed display of original department actions",
          "Zero generative AI paraphrasing",
        ]}
      />
    </DashboardShell>
  );
}
