import { DashboardShell } from "@/components/dashboard/DashboardShell";
import { ModuleFoundationCard } from "@/components/dashboard/ModuleFoundationCard";

export default function AuthorityMapPage() {
  return (
    <DashboardShell role="authority" title="Geographic Intelligence" breadcrumb="Map">
      <ModuleFoundationCard
        phase="Phase 7"
        protectedRoute
        title="Ward & Locality Geographic Intelligence"
        description="Visualise incident clusters, hotspots, and infrastructure history using Leaflet and OpenStreetMap."
        plannedCapabilities={[
          "Category and department map filters",
          "Resolved vs. unresolved hotspot comparison",
          "Infrastructure asset history overlays",
        ]}
      />
    </DashboardShell>
  );
}
