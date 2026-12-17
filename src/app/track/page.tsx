import { DashboardShell } from "@/components/dashboard/DashboardShell";
import { ModuleFoundationCard } from "@/components/dashboard/ModuleFoundationCard";

export default function TrackComplaintPage() {
  return (
    <DashboardShell role="citizen" title="Track Complaint" breadcrumb="Track">
      <ModuleFoundationCard
        phase="Phase 4"
        title="Transparent Complaint Tracking"
        description="Follow every step from submission and department routing to resolution verification."
        plannedCapabilities={[
          "Lookup by complaint reference ID",
          "Auditable status history timeline",
          "Department assignment and review notes",
        ]}
      />
    </DashboardShell>
  );
}
