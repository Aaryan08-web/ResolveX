import { DashboardShell } from "@/components/dashboard/DashboardShell";
import { ModuleFoundationCard } from "@/components/dashboard/ModuleFoundationCard";

export default function AuthorityAlertsPage() {
  return (
    <DashboardShell role="authority" title="Emerging Issue Alerts" breadcrumb="Alerts">
      <ModuleFoundationCard
        phase="Phase 6"
        protectedRoute
        title="Statistical Emerging Trend Alerts"
        description="Monitor unusual increases in similar complaints across localities and time windows using conventional statistical baselines."
        plannedCapabilities={[
          "Frequency vs. historical baseline comparison",
          "Locality-scoped review alerts",
          "No speculative future predictions",
        ]}
      />
    </DashboardShell>
  );
}
