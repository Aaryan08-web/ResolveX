import { DashboardShell } from "@/components/dashboard/DashboardShell";
import { ModuleFoundationCard } from "@/components/dashboard/ModuleFoundationCard";

export default function NearbyIssuesPage() {
  return (
    <DashboardShell role="citizen" title="Nearby Issues" breadcrumb="Nearby">
      <ModuleFoundationCard
        phase="Phase 7"
        title="Locality-Level Civic Map"
        description="Explore nearby reported civic issues on an interactive OpenStreetMap view with privacy-preserving locality aggregation."
        plannedCapabilities={[
          "Leaflet + OpenStreetMap interactive visualization",
          "Category and resolution status filters",
          "Residential location privacy protection",
        ]}
      />
    </DashboardShell>
  );
}
