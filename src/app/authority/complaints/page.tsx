import { DashboardShell } from "@/components/dashboard/DashboardShell";
import { ModuleFoundationCard } from "@/components/dashboard/ModuleFoundationCard";

export default function AuthorityComplaintsPage() {
  return (
    <DashboardShell role="authority" title="Complaint Inbox" breadcrumb="Complaints">
      <ModuleFoundationCard
        phase="Phase 5"
        protectedRoute
        title="Multilingual Complaint Inbox"
        description="Review incoming citizen complaints with Param 2 department recommendations and uncertain-match review flags."
        plannedCapabilities={[
          "Primary & secondary department routing review",
          "Human override for uncertain classifications",
          "Original language text preserved alongside metadata",
        ]}
      />
    </DashboardShell>
  );
}
