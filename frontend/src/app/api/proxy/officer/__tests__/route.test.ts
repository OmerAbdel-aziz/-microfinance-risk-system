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

import { GET } from "../applications/route";
import { POST as decisionPOST } from "../applications/[id]/decision/route";
import { auth } from "@/lib/auth";
import { generateBffToken } from "@/lib/token";

describe("Officer Proxy Routes", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    process.env.BACKEND_URL = "http://localhost:8080";
  });

  describe("GET /api/proxy/officer/applications", () => {
    it("should return 401 when session is missing", async () => {
      const request = createMockRequest();
      vi.mocked(auth.api.getSession).mockResolvedValue(null);

      const response = await GET(request);

      expect(response.status).toBe(401);
    });

    it("should return 403 when user role is not OFFICER", async () => {
      const request = createMockRequest();
      vi.mocked(auth.api.getSession).mockResolvedValue(
        createMockSession({ role: "BORROWER" })
      );

      const response = await GET(request);

      expect(response.status).toBe(403);
      const body = await response.json();
      expect(body.error).toBe("Forbidden");
    });

    it("should allow OFFICER role to access", async () => {
      const session = createMockSession({ userId: "officer-1", role: "OFFICER" });
      const request = createMockRequest();

      vi.mocked(auth.api.getSession).mockResolvedValue(session);
      vi.spyOn(global, "fetch").mockResolvedValue(
        new Response(JSON.stringify([]), { status: 200 })
      );

      const response = await GET(request);

      expect(response.status).toBe(200);
    });

    it("should not scope applications to officer's user ID", async () => {
      const session = createMockSession({ userId: "officer-1", role: "OFFICER" });
      const request = createMockRequest();

      vi.mocked(auth.api.getSession).mockResolvedValue(session);
      const fetchSpy = vi.spyOn(global, "fetch").mockResolvedValue(
        new Response(JSON.stringify([]), { status: 200 })
      );

      await GET(request);

      expect(fetchSpy).toHaveBeenCalledWith(
        expect.stringContaining("/api/v1/applications"),
        expect.any(Object)
      );
      expect(fetchSpy.mock.calls[0][0]).not.toContain("userId=");
    });

    it("should support status filter for officer queue", async () => {
      const session = createMockSession({ userId: "officer-1", role: "OFFICER" });
      const request = createMockRequest({ searchParams: { status: "assessed" } });

      vi.mocked(auth.api.getSession).mockResolvedValue(session);
      const fetchSpy = vi.spyOn(global, "fetch").mockResolvedValue(
        new Response(JSON.stringify([]), { status: 200 })
      );

      await GET(request);

      expect(fetchSpy.mock.calls[0][0]).toContain("status=assessed");
    });
  });

  describe("POST /api/proxy/officer/applications/[id]/decision", () => {
    it("should allow officer to make decisions", async () => {
      const session = createMockSession({ userId: "officer-1", role: "OFFICER" });
      const appId = "app-123";
      const decision = { type: "APPROVED", reason: "" };
      const request = createMockRequest({
        method: "POST",
        params: { id: appId },
        body: decision,
      });

      vi.mocked(auth.api.getSession).mockResolvedValue(session);
      vi.spyOn(global, "fetch").mockResolvedValue(
        new Response(JSON.stringify({ success: true }), { status: 200 })
      );

      const response = await decisionPOST(request, { params: { id: appId } });

      expect(response.status).toBe(200);
    });

    it("should return 400 when decision type is invalid", async () => {
      const session = createMockSession({ userId: "officer-1", role: "OFFICER" });
      const request = createMockRequest({
        method: "POST",
        params: { id: "app-123" },
        body: { type: "INVALID_TYPE", reason: "" },
      });

      vi.mocked(auth.api.getSession).mockResolvedValue(session);

      const response = await decisionPOST(request, { params: { id: "app-123" } });

      expect(response.status).toBe(400);
      const body = await response.json();
      expect(body.error).toBe("Invalid request body");
    });

    it("should return 400 when type is missing", async () => {
      const session = createMockSession({ userId: "officer-1", role: "OFFICER" });
      const request = createMockRequest({
        method: "POST",
        params: { id: "app-123" },
        body: { reason: "some reason" },
      });

      vi.mocked(auth.api.getSession).mockResolvedValue(session);

      const response = await decisionPOST(request, { params: { id: "app-123" } });

      expect(response.status).toBe(400);
    });

    it("should return 401 when session is missing for decision", async () => {
      const request = createMockRequest({
        method: "POST",
        params: { id: "app-123" },
        body: { type: "APPROVED", reason: "" },
      });
      vi.mocked(auth.api.getSession).mockResolvedValue(null);

      const response = await decisionPOST(request, { params: { id: "app-123" } });

      expect(response.status).toBe(401);
    });
  });
});
