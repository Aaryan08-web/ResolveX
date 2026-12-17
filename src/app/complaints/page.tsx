import { DashboardShell } from "@/components/dashboard/DashboardShell";
import { ModuleFoundationCard } from "@/components/dashboard/ModuleFoundationCard";

export default function MyComplaintsPage() {
  return (
    <DashboardShell role="citizen" title="My Complaints" breadcrumb="Complaints">
      <ModuleFoundationCard
        phase="Phase 4"
        title="Submitted Complaints History"
        description="View all complaints you have submitted in their original language alongside linked shared incidents."
        plannedCapabilities={[
          "Preserved original complaint text and timestamps",
          "Department routing and review status",
          "Linked shared incident participation count",
        ]}
      />
    </DashboardShell>
  );
}
