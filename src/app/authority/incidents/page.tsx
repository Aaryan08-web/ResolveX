import { DashboardShell } from "@/components/dashboard/DashboardShell";
import { ModuleFoundationCard } from "@/components/dashboard/ModuleFoundationCard";

export default function AuthorityIncidentsPage() {
  return (
    <DashboardShell role="authority" title="Incident Groups" breadcrumb="Incidents">
      <ModuleFoundationCard
        phase="Phase 5"
        protectedRoute
        title="Collective Incident Management"
        description="Manage grouped civic incidents across languages, tracking unique citizen reports and cross-department coordination."
        plannedCapabilities={[
          "Report counts and unique participating citizens",
          "Cross-department connected problem links",
          "Auditable status history updates",
        ]}
      />
    </DashboardShell>
  );
}
