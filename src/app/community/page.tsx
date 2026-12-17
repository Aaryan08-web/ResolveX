import { DashboardShell } from "@/components/dashboard/DashboardShell";
import { ModuleFoundationCard } from "@/components/dashboard/ModuleFoundationCard";

export default function CommunityIssuesPage() {
  return (
    <DashboardShell role="citizen" title="Community Issues" breadcrumb="Community">
      <ModuleFoundationCard
        phase="Phase 4"
        title="Collective Incident Groups"
        description="Discover and confirm shared community incidents in your area—preventing duplicate confirmations per user."
        plannedCapabilities={[
          "Unique participating citizen counts",
          "One confirmation per citizen enforcement",
          "Cross-language incident summaries",
        ]}
      />
    </DashboardShell>
  );
}
