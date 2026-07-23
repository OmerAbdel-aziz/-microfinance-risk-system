import { z } from "zod";

const ApplicationSchema = z.object({
  id: z.string(),
  referenceNumber: z.string().optional(),
  userId: z.string(),
  status: z.string(),
  track: z.string(),
  createdAt: z.string(),
  updatedAt: z.string(),
});

const ApplicationsSchema = z.array(ApplicationSchema);

type Application = z.infer<typeof ApplicationSchema>;

const DecisionResponseSchema = z.object({
  success: z.boolean(),
  applicationId: z.string(),
  decision: z.string(),
});

const TRACK_VALUES = ["PERSONAL", "BUSINESS"] as const;

function getProxyUrl(role: string, path: string): string {
  return `/api/proxy/${role.toLowerCase()}/applications${path}`;
}

async function handleResponse<T>(response: Response, parse: (data: unknown) => T): Promise<T> {
  if (!response.ok) {
    const error = await response.json().catch(() => ({ error: "Unknown error" }));
    switch (response.status) {
      case 401:
        throw new Error("Unauthorized");
      case 403:
        throw new Error("Forbidden");
      case 404:
        throw new Error("Application not found");
      default:
        throw new Error(error.error || `Server error: ${response.status}`);
    }
  }

  const data = await response.json();
  return parse(data);
}

export async function getApplications(role: string = "borrower"): Promise<Application[]> {
  const response = await fetch(getProxyUrl(role, ""));
  return handleResponse(response, (data) => {
    const result = ApplicationsSchema.safeParse(data);
    if (!result.success) {
      throw new Error("Invalid response format");
    }
    return result.data;
  });
}

export async function getApplicationById(id: string, role: string = "borrower"): Promise<Application> {
  const response = await fetch(getProxyUrl(role, `/${id}`));
  return handleResponse(response, (data) => {
    const result = ApplicationSchema.safeParse(data);
    if (!result.success) {
      throw new Error("Invalid response format");
    }
    return result.data;
  });
}

export async function createApplication(
  input: { track: string; formData: Record<string, unknown> },
  role: string = "borrower"
): Promise<Application> {
  if (!TRACK_VALUES.includes(input.track as any)) {
    throw new Error("Invalid input");
  }

  const response = await fetch(getProxyUrl(role, ""), {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(input),
  });

  return handleResponse(response, (data) => {
    const result = ApplicationSchema.safeParse(data);
    if (!result.success) {
      throw new Error("Invalid response format");
    }
    return result.data;
  });
}

export async function getOfficerQueue(status?: string): Promise<Application[]> {
  const url = status
    ? `${getProxyUrl("officer", "")}?status=${encodeURIComponent(status)}`
    : getProxyUrl("officer", "");

  const response = await fetch(url);
  return handleResponse(response, (data) => {
    const result = ApplicationsSchema.safeParse(data);
    if (!result.success) {
      throw new Error("Invalid response format");
    }
    return result.data;
  });
}

export async function makeDecision(
  applicationId: string,
  decision: { type: string; reason: string }
): Promise<{ success: boolean; applicationId: string; decision: string }> {
  const response = await fetch(getProxyUrl("officer", `/${applicationId}/decision`), {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(decision),
  });

  return handleResponse(response, (data) => {
    const result = DecisionResponseSchema.safeParse(data);
    if (!result.success) {
      throw new Error("Invalid response format");
    }
    return result.data;
  });
}
