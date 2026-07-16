export type ApplicationStatus =
  | "initial"
  | "pending_visit"
  | "visit_completed"
  | "approved";

export interface StatusHistoryEntry {
  status: ApplicationStatus;
  label: string;
  timestamp: string;
}

export interface Application {
  id: string;
  referenceNumber: string;
  userId: string;
  status: ApplicationStatus;
  createdAt: string;
  updatedAt: string;
  statusHistory: StatusHistoryEntry[];

  address: string;
  activityType: string;
  fundingPurpose: string;
  amount: string;
  repaymentPeriodValue: string;
  repaymentPeriodUnit: string;
  notes: string;
}

export interface CreateApplicationInput {
  address: string;
  activityType: string;
  fundingPurpose: string;
  amount: string;
  repaymentPeriodValue: string;
  repaymentPeriodUnit: string;
  notes: string;
}
