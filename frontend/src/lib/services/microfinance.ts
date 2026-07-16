import type {
  Application,
  ApplicationStatus,
  CreateApplicationInput,
  StatusHistoryEntry,
} from "@/lib/types/application";
import { getStatusLabel } from "./status-labels";

let idCounter = 4;
const applications: Application[] = [];

const seedNow = new Date().toISOString();
const seedBase = Date.now();

const seedStatuses: ApplicationStatus[] = [
  "initial",
  "pending_visit",
  "visit_completed",
  "approved",
];

seedStatuses.forEach((status, i) => {
  const history: StatusHistoryEntry[] = [
    {
      status: "initial",
      label: getStatusLabel("initial"),
      timestamp: new Date(seedBase - (4 - i) * 3600000).toISOString(),
    },
  ];
  if (status !== "initial") {
    history.push({
      status: "pending_visit",
      label: getStatusLabel("pending_visit"),
      timestamp: new Date(seedBase - (3 - i) * 3600000).toISOString(),
    });
  }
  if (status === "visit_completed" || status === "approved") {
    history.push({
      status: "visit_completed",
      label: getStatusLabel("visit_completed"),
      timestamp: new Date(seedBase - (2 - i) * 3600000).toISOString(),
    });
  }
  if (status === "approved") {
    history.push({
      status: "approved",
      label: getStatusLabel("approved"),
      timestamp: new Date(seedBase - 3600000).toISOString(),
    });
  }

  applications.push({
    id: String(i + 1),
    referenceNumber: `REF-${String(i + 1).padStart(6, "0")}`,
    userId: "mock-sub-001",
    status,
    createdAt: new Date(seedBase - (4 - i) * 86400000).toISOString(),
    updatedAt: seedNow,
    statusHistory: history,
    address: "Khartoum, Bahri, Al-Haj Yousif",
    activityType: "Agriculture",
    fundingPurpose: "Equipment Purchase",
    amount: "250000",
    repaymentPeriodValue: "12",
    repaymentPeriodUnit: "months",
    notes: i === 3 ? "Financing approved and amount disbursed." : "",
  });
});

function generateReferenceNumber(): string {
  const num = String(idCounter).padStart(6, "0");
  return `REF-${num}`;
}

function now(): string {
  return new Date().toISOString();
}

export async function createApplication(
  userId: string,
  input: CreateApplicationInput
): Promise<Application> {
  const id = String(idCounter++);
  const referenceNumber = generateReferenceNumber();

  const initialStatus: StatusHistoryEntry = {
    status: "initial",
    label: getStatusLabel("initial"),
    timestamp: now(),
  };

  const application: Application = {
    id,
    referenceNumber,
    userId,
    status: "initial",
    createdAt: now(),
    updatedAt: now(),
    statusHistory: [initialStatus],
    address: input.address,
    activityType: input.activityType,
    fundingPurpose: input.fundingPurpose,
    amount: input.amount,
    repaymentPeriodValue: input.repaymentPeriodValue,
    repaymentPeriodUnit: input.repaymentPeriodUnit,
    notes: input.notes,
  };

  applications.push(application);
  return application;
}

export async function getUserApplications(
  userId: string
): Promise<Application[]> {
  return applications
    .filter((a) => a.userId === userId)
    .sort(
      (a, b) =>
        new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    );
}

export async function getApplicationById(
  id: string
): Promise<Application | null> {
  return applications.find((a) => a.id === id) ?? null;
}

export async function getActiveApplication(
  userId: string
): Promise<Application | null> {
  return (
    applications.find(
      (a) =>
        a.userId === userId &&
        !["approved"].includes(a.status)
    ) ?? null
  );
}

export async function updateApplicationStatus(
  id: string,
  newStatus: ApplicationStatus
): Promise<Application | null> {
  const app = applications.find((a) => a.id === id);
  if (!app) return null;

  const entry: StatusHistoryEntry = {
    status: newStatus,
    label: getStatusLabel(newStatus),
    timestamp: now(),
  };

  app.status = newStatus;
  app.updatedAt = now();
  app.statusHistory.push(entry);

  return app;
}
