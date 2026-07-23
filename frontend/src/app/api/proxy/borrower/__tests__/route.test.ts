import { describe, it, expect, vi, beforeEach } from "vitest";
import { createMockRequest, createMockSession } from "@/lib/__test-utils__";

vi.mock("@/lib/auth", () => ({
  auth: {
    api: {
      getSession: vi.fn(),
    },
  },
}));

vi.mock("@/lib/token", () => ({
  generateBffToken: vi.fn().mockReturnValue("mock-jwt-token"),
}));

import { GET, POST } from "../applications/route";
import { auth } from "@/lib/auth";
import { generateBffToken } from "@/lib/token";

describe("Borrower Proxy Routes", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    process.env.BACKEND_URL = "http://localhost:8080";
  });

  describe("GET /api/proxy/borrower/applications", () => {
    it("should return 401 when session is missing", async () => {
      const request = createMockRequest();
      vi.mocked(auth.api.getSession).mockResolvedValue(null);

      const response = await GET(request);

      expect(response.status).toBe(401);
      const body = await response.json();
      expect(body.error).toBe("Unauthorized");
    });

    it("should return 401 when session has no user id", async () => {
      const request = createMockRequest();
      vi.mocked(auth.api.getSession).mockResolvedValue({ user: {} });

      const response = await GET(request);

      expect(response.status).toBe(401);
    });

    it("should return 403 when user role is not BORROWER", async () => {
      const request = createMockRequest();
      vi.mocked(auth.api.getSession).mockResolvedValue(
        createMockSession({ role: "OFFICER" })
      );

      const response = await GET(request);

      expect(response.status).toBe(403);
      const body = await response.json();
      expect(body.error).toBe("Forbidden");
    });

    it("should generate Bearer token with userId and role", async () => {
      const session = createMockSession({
        userId: "user-123",
        role: "BORROWER",
      });
      const request = createMockRequest();

      vi.mocked(auth.api.getSession).mockResolvedValue(session);
      vi.spyOn(global, "fetch").mockResolvedValue(
        new Response(JSON.stringify([]), { status: 200 })
      );

      await GET(request);

      expect(generateBffToken).toHaveBeenCalledWith("user-123", "BORROWER");
    });

    it("should forward request to Spring Boot with Bearer token", async () => {
      const session = createMockSession({ userId: "user-123", role: "BORROWER" });
      const request = createMockRequest();

      vi.mocked(auth.api.getSession).mockResolvedValue(session);
      const fetchSpy = vi.spyOn(global, "fetch").mockResolvedValue(
        new Response(JSON.stringify([]), { status: 200 })
      );

      await GET(request);

      expect(fetchSpy).toHaveBeenCalledWith(
        expect.stringContaining("/api/v1/applications"),
        expect.objectContaining({
          headers: expect.objectContaining({
            Authorization: "Bearer mock-jwt-token",
          }),
        })
      );
    });

    it("should scope applications to authenticated user's ID", async () => {
      const userId = "borrower-456";
      const session = createMockSession({ userId, role: "BORROWER" });
      const request = createMockRequest();

      vi.mocked(auth.api.getSession).mockResolvedValue(session);
      const fetchSpy = vi.spyOn(global, "fetch").mockResolvedValue(
        new Response(JSON.stringify([]), { status: 200 })
      );

      await GET(request);

      expect(fetchSpy).toHaveBeenCalledWith(
        expect.stringContaining(`/api/v1/applications?userId=${userId}`),
        expect.any(Object)
      );
    });
  });

  describe("POST /api/proxy/borrower/applications", () => {
    it("should forward application creation to Spring Boot", async () => {
      const session = createMockSession({ userId: "user-123", role: "BORROWER" });
      const applicationData = {
        track: "BUSINESS",
        formData: { projectName: "Test Project" },
      };
      const request = createMockRequest({
        method: "POST",
        body: applicationData,
      });

      vi.mocked(auth.api.getSession).mockResolvedValue(session);

      const mockResponse = {
        id: "new-app-123",
        status: "initial",
        ...applicationData,
      };

      vi.spyOn(global, "fetch").mockResolvedValue(
        new Response(JSON.stringify(mockResponse), { status: 201 })
      );

      const response = await POST(request);

      expect(response.status).toBe(201);
      const body = await response.json();
      expect(body.id).toBe("new-app-123");
    });

    it("should forward only validated fields to backend", async () => {
      const userId = "user-123";
      const session = createMockSession({ userId, role: "BORROWER" });
      const request = createMockRequest({
        method: "POST",
        body: { track: "BUSINESS", formData: { foo: "bar" } },
      });

      vi.mocked(auth.api.getSession).mockResolvedValue(session);
      const fetchSpy = vi.spyOn(global, "fetch").mockResolvedValue(
        new Response(JSON.stringify({ id: "new-123" }), { status: 201 })
      );

      await POST(request);

      const forwardedBody = JSON.parse(fetchSpy.mock.calls[0][1].body);
      expect(forwardedBody).toEqual({ track: "BUSINESS", formData: { foo: "bar" } });
      expect(forwardedBody.userId).toBeUndefined();
    });

    it("should return 400 when track is missing", async () => {
      const session = createMockSession({ userId: "user-123", role: "BORROWER" });
      const request = createMockRequest({
        method: "POST",
        body: { formData: {} },
      });

      vi.mocked(auth.api.getSession).mockResolvedValue(session);

      const response = await POST(request);

      expect(response.status).toBe(400);
      const body = await response.json();
      expect(body.error).toBe("Invalid request body");
    });

    it("should return 400 when track is invalid", async () => {
      const session = createMockSession({ userId: "user-123", role: "BORROWER" });
      const request = createMockRequest({
        method: "POST",
        body: { track: "INVALID" },
      });

      vi.mocked(auth.api.getSession).mockResolvedValue(session);

      const response = await POST(request);

      expect(response.status).toBe(400);
    });

    it("should return 401 when session is missing", async () => {
      const request = createMockRequest({ method: "POST", body: {} });
      vi.mocked(auth.api.getSession).mockResolvedValue(null);

      const response = await POST(request);

      expect(response.status).toBe(401);
    });
  });
});
