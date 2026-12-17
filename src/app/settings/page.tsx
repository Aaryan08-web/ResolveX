import { DashboardShell } from "@/components/dashboard/DashboardShell";
import { ModuleFoundationCard } from "@/components/dashboard/ModuleFoundationCard";

export default function SettingsPage() {
  return (
    <DashboardShell role="citizen" title="Language & Accessibility Settings" breadcrumb="Settings">
      <ModuleFoundationCard
        phase="Phase 2 & 4"
        title="Profile, Language & Accessibility"
        description="Manage your preferred interface language, accessibility settings, and account profile."
        plannedCapabilities={[
          "Persistent interface language (English, Hindi, Marathi)",
          "Text scale, high contrast, and reduced motion controls",
          "Profile management via Supabase Auth (Phase 2)",
        ]}
      />
    </DashboardShell>
  );
}
