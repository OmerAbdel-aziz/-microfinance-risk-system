import { NextRequest } from "next/server";

export function createMockRequest(options?: {
  method?: string;
  body?: any;
  params?: Record<string, string>;
  searchParams?: Record<string, string>;
  headers?: Record<string, string>;
}): NextRequest {
  const url = new URL("http://localhost:3000/api/proxy/borrower/applications");

  if (options?.searchParams) {
    Object.entries(options.searchParams).forEach(([key, value]) => {
      url.searchParams.set(key, value);
    });
  }

  const request = new NextRequest(url, {
    method: options?.method || "GET",
    body: options?.body ? JSON.stringify(options.body) : undefined,
    headers: {
      "Content-Type": "application/json",
      ...options?.headers,
    },
  });

  return request;
}

export function createMockSession(options?: {
  userId?: string;
  role?: string;
}) {
  return {
    user: {
      id: options?.userId || "user-123",
      role: options?.role || "BORROWER",
      email: "test@example.com",
    },
  };
}
