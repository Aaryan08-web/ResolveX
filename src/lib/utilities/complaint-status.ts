export type ComplaintStatus =
  | "submitted"
  | "grouped"
  | "under_review"
  | "in_progress"
  | "resolved"
  | "disputed";

export const STATUS_LABELS: Record<string, string> = {
  submitted: "Submitted",
  grouped: "Grouped",
  under_review: "Under Review",
  in_progress: "In Progress",
  resolved: "Resolved",
  disputed: "Disputed",
  open: "Open",
};

export function getStatusBadgeVariant(
  status: string
): "default" | "primary" | "teal" | "emerald" | "saffron" {
  switch (status) {
    case "submitted":
      return "primary";
    case "grouped":
      return "teal";
    case "under_review":
    case "in_progress":
      return "saffron";
    case "resolved":
      return "emerald";
    default:
      return "default";
  }
}

export function formatShortDate(iso: string): string {
  try {
    return new Intl.DateTimeFormat("en-IN", {
      day: "numeric",
      month: "short",
      year: "numeric",
    }).format(new Date(iso));
  } catch {
    return iso;
  }
}
