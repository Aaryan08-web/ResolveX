import { DashboardShell } from "@/components/dashboard/DashboardShell";
import { ModuleFoundationCard } from "@/components/dashboard/ModuleFoundationCard";

export default function ResolutionVerificationPage() {
  return (
    <DashboardShell role="citizen" title="Resolution Verification" breadcrumb="Resolutions">
      <ModuleFoundationCard
        phase="Phase 6"
        title="Citizen Resolution Accountability"
        description="Confirm resolved civic issues, dispute incomplete work, or attach follow-up evidence for review."
        plannedCapabilities={[
          "Confirm or dispute marked resolutions",
          "Submit follow-up evidence and timestamps",
          "Recurrence comparison against closed incidents",
        ]}
      />
    </DashboardShell>
  );
}
