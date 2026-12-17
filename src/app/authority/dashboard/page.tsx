import { DashboardShell } from "@/components/dashboard/DashboardShell";
import { ModuleFoundationCard } from "@/components/dashboard/ModuleFoundationCard";

export default function AuthorityDashboardPage() {
  return (
    <DashboardShell role="authority" title="Authority Overview" breadcrumb="Overview">
      <ModuleFoundationCard
        phase="Phase 5"
        protectedRoute
        title="Authority Operations Overview"
        description="Role-protected administrative overview for civic department officers. Requires verified server-side role provisioning in Phase 2."
        plannedCapabilities={[
          "Department-scoped complaint queue",
          "Active shared incident groups",
          "Emerging statistical trend alerts",
          "Resolution verification status",
        ]}
      />
    </DashboardShell>
  );
}
