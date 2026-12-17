import { DashboardShell } from "@/components/dashboard/DashboardShell";
import { ModuleFoundationCard } from "@/components/dashboard/ModuleFoundationCard";

export default function CitizenDashboardPage() {
  return (
    <DashboardShell role="citizen" title="Citizen Dashboard" breadcrumb="Dashboard">
      <ModuleFoundationCard
        phase="Phase 4"
        title="Citizen Overview & Activity"
        description="Your personal hub for tracking submitted civic complaints, nearby community issues, and resolution verification."
        plannedCapabilities={[
          "Active complaint status cards and timeline",
          "Quick multilingual complaint submission",
          "Nearby shared incidents for community confirmation",
          "Notification feed for department updates",
        ]}
      />
    </DashboardShell>
  );
}
