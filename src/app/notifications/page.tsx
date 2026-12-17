import { DashboardShell } from "@/components/dashboard/DashboardShell";
import { ModuleFoundationCard } from "@/components/dashboard/ModuleFoundationCard";

export default function NotificationsPage() {
  return (
    <DashboardShell role="citizen" title="Notifications" breadcrumb="Notifications">
      <ModuleFoundationCard
        phase="Phase 4"
        title="Civic Updates & Alerts"
        description="Receive updates when your complaint is routed, grouped into a shared incident, or marked resolved for verification."
        plannedCapabilities={[
          "Department routing updates",
          "Resolution verification requests",
          "Community confirmation milestones",
        ]}
      />
    </DashboardShell>
  );
}
