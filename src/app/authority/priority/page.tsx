import { DashboardShell } from "@/components/dashboard/DashboardShell";
import { ModuleFoundationCard } from "@/components/dashboard/ModuleFoundationCard";

export default function AuthorityPriorityPage() {
  return (
    <DashboardShell role="authority" title="Priority Queue" breadcrumb="Priority">
      <ModuleFoundationCard
        phase="Phase 5"
        protectedRoute
        title="Explainable Priority Queue"
        description="Review incidents ordered by transparent scoring factors with mandatory safety/emergency bypass and authorised human overrides."
        plannedCapabilities={[
          "Factor breakdown (confirmations, duration, recurrence, growth)",
          "Emergency override independent of popularity",
          "Authorised human priority adjustment with audit log",
        ]}
      />
    </DashboardShell>
  );
}
