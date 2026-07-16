import type { ApplicationStatus } from "@/lib/types/application";

const STATUS_LABELS: Record<ApplicationStatus, string> = {
  initial: "Initial",
  pending_visit: "Pending Visit",
  visit_completed: "Visit Completed",
  approved: "Approved",
};

export function getStatusLabel(status: ApplicationStatus): string {
  return STATUS_LABELS[status];
}
