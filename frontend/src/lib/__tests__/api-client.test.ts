import { describe, it, expect, vi, beforeEach } from "vitest";

vi.mock("next/navigation", () => ({
  useRouter: vi.fn(),
}));

import { getApplications, getApplicationById, createApplication, makeDecision } from "@/lib/api-client";

describe("API Client — Zod Validation", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe("getApplications", () => {
    it("should return validated applications array", async () => {
      const mockApplications = [
        {
          id: "1",
          referenceNumber: "REF-000001",
          userId: "user-123",
          status: "initial",
          track: "BUSINESS",
          createdAt: "2024-01-01T00:00:00Z",
          updatedAt: "2024-01-01T00:00:00Z",
        },
      ];

      vi.spyOn(global, "fetch").mockResolvedValue(
        new Response(JSON.stringify(mockApplications), { status: 200 })
      );

      const result = await getApplications();

      expect(result).toHaveLength(1);
      expect(result[0].id).toBe("1");
    });

    it("should throw error when response is not an array", async () => {
      vi.spyOn(global, "fetch").mockResolvedValue(
        new Response(JSON.stringify({ error: "Server error" }), { status: 200 })
      );

      await expect(getApplications()).rejects.toThrow("Invalid response format");
    });

    it("should throw error when application has missing required fields", async () => {
      const invalidApplication = [
        {
          id: "1",
        },
      ];

      vi.spyOn(global, "fetch").mockResolvedValue(
        new Response(JSON.stringify(invalidApplication), { status: 200 })
      );

      await expect(getApplications()).rejects.toThrow("Invalid response format");
    });
  });

  describe("getApplicationById", () => {
    it("should return validated application", async () => {
      const mockApplication = {
        id: "1",
        referenceNumber: "REF-000001",
        userId: "user-123",
        status: "initial",
        track: "BUSINESS",
        createdAt: "2024-01-01T00:00:00Z",
        updatedAt: "2024-01-01T00:00:00Z",
      };

      vi.spyOn(global, "fetch").mockResolvedValue(
        new Response(JSON.stringify(mockApplication), { status: 200 })
      );

      const result = await getApplicationById("1");

      expect(result.id).toBe("1");
    });

    it("should throw error when application not found", async () => {
      vi.spyOn(global, "fetch").mockResolvedValue(
        new Response(JSON.stringify({ error: "Not found" }), { status: 404 })
      );

      await expect(getApplicationById("999")).rejects.toThrow("Application not found");
    });
  });

  describe("createApplication", () => {
    it("should send validated request and return created application", async () => {
      const input = {
        track: "BUSINESS" as const,
        formData: {
          projectName: "Test Project",
          sector: "Agriculture",
        },
      };

      const mockResponse = {
        id: "new-123",
        referenceNumber: "REF-000001",
        userId: "user-123",
        status: "initial",
        track: "BUSINESS",
        createdAt: "2024-01-01T00:00:00Z",
        updatedAt: "2024-01-01T00:00:00Z",
      };

      vi.spyOn(global, "fetch").mockResolvedValue(
        new Response(JSON.stringify(mockResponse), { status: 201 })
      );

      const result = await createApplication(input);

      expect(result.id).toBe("new-123");
    });

    it("should throw error when request body is invalid", async () => {
      const invalidInput = {
        track: "INVALID_TRACK",
      };

      await expect(createApplication(invalidInput as any)).rejects.toThrow("Invalid input");
    });
  });

  describe("makeDecision", () => {
    it("should return validated decision response", async () => {
      const mockResponse = {
        success: true,
        applicationId: "app-123",
        decision: "APPROVED",
      };

      vi.spyOn(global, "fetch").mockResolvedValue(
        new Response(JSON.stringify(mockResponse), { status: 200 })
      );

      const result = await makeDecision("app-123", { type: "APPROVED", reason: "" });

      expect(result.success).toBe(true);
      expect(result.applicationId).toBe("app-123");
      expect(result.decision).toBe("APPROVED");
    });

    it("should throw error when response is invalid", async () => {
      vi.spyOn(global, "fetch").mockResolvedValue(
        new Response(JSON.stringify({ unexpected: "shape" }), { status: 200 })
      );

      await expect(
        makeDecision("app-123", { type: "APPROVED", reason: "" })
      ).rejects.toThrow("Invalid response format");
    });
  });
});

describe("API Client — Error Handling", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("should handle network errors", async () => {
    vi.spyOn(global, "fetch").mockRejectedValue(new Error("Network error"));

    await expect(getApplications()).rejects.toThrow("Network error");
  });

  it("should handle 401 Unauthorized", async () => {
    vi.spyOn(global, "fetch").mockResolvedValue(
      new Response(JSON.stringify({ error: "Unauthorized" }), { status: 401 })
    );

    await expect(getApplications()).rejects.toThrow("Unauthorized");
  });

  it("should handle 403 Forbidden", async () => {
    vi.spyOn(global, "fetch").mockResolvedValue(
      new Response(JSON.stringify({ error: "Forbidden" }), { status: 403 })
    );

    await expect(getApplications()).rejects.toThrow("Forbidden");
  });

  it("should handle 500 Server Error", async () => {
    vi.spyOn(global, "fetch").mockResolvedValue(
      new Response(JSON.stringify({ error: "Internal server error" }), { status: 500 })
    );

    await expect(getApplications()).rejects.toThrow("Internal server error");
  });
});
