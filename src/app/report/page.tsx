import { DashboardShell } from "@/components/dashboard/DashboardShell";
import { ModuleFoundationCard } from "@/components/dashboard/ModuleFoundationCard";

export default function ReportIssuePage() {
  return (
    <DashboardShell role="citizen" title="Report an Issue" breadcrumb="Report">
      <ModuleFoundationCard
        phase="Phase 4"
        title="Multilingual Complaint Submission"
        description="Submit public infrastructure issues in English, Hindi, or Marathi without needing to know the responsible government department."
        plannedCapabilities={[
          "Natural text input with OS keyboard voice typing support",
          "Automatic primary & secondary department recommendation via Param 2",
          "Cross-language duplicate discovery with user confirmation",
          "Location, landmark, and optional photo attachment",
        ]}
      />
    </DashboardShell>
  );
}
