# OZO-30: BFF Proxy Routes & Auth Filter — TDD Test Specification

**Issue:** [OZO-30](https://linear.app/oone/issue/OZO-30/5-bff-proxy-routes-and-auth-filter)
**Approach:** Test-Driven Development (TDD)
**JWT Secret:** Shared between BFF and Spring Boot (`jwt.secret` / `BFF_JWT_SECRET`)
**Token Expiration:** 15 minutes

---

## Table of Contents

1. [Spring Boot Auth Filter Tests](#1-spring-boot-auth-filter-tests)
2. [BFF Token Generation Tests](#2-bff-token-generation-tests)
3. [Proxy Route Tests — Borrower](#3-proxy-route-tests--borrower)
4. [Proxy Route Tests — Officer](#4-proxy-route-tests--officer)
5. [API Client Tests (Zod Validation)](#5-api-client-tests-zod-validation)
6. [Integration / E2E Tests](#6-integration--e2e-tests)

---

## 1. Spring Boot Auth Filter Tests

**File:** `loan-risk-backend/spring-boot-service/src/test/java/com microfinance/loanrisk/config/JwtAuthFilterTest.java`

### 1.1 Valid Token — Sets User Context

```java
@Test
void shouldSetUserContext_whenValidBearerTokenProvided() {
    // Arrange
    String userId = UUID.randomUUID().toString();
    String role = "BORROWER";
    String token = generateTestToken(userId, role);
    
    MockHttpServletRequest request = new MockHttpServletRequest();
    request.addHeader("Authorization", "Bearer " + token);
    
    // Act
    filter.doFilterInternal(request, response, chain);
    
    // Assert
    UserContext ctx = UserContext.getCurrent();
    assertThat(ctx.getUserId()).isEqualTo(userId);
    assertThat(ctx.getRole()).isEqualTo("BORROWER");
}
```

### 1.2 Missing Authorization Header — Returns 401

```java
@Test
void shouldReturn401_whenAuthorizationHeaderMissing() {
    // Arrange
    MockHttpServletRequest request = new MockHttpServletRequest();
    // No Authorization header
    
    // Act
    filter.doFilterInternal(request, response, chain);
    
    // Assert
    assertThat(response.getStatus()).isEqualTo(HttpServletResponse.SC_UNAUTHORIZED);
    assertThat(response.getContentAsString()).contains("Missing or invalid Authorization header");
}
```

### 1.3 Malformed Token — Returns 401

```java
@Test
void shouldReturn401_whenTokenIsMalformed() {
    // Arrange
    MockHttpServletRequest request = new MockHttpServletRequest();
    request.addHeader("Authorization", "Bearer not-a-valid-jwt");
    
    // Act
    filter.doFilterInternal(request, response, chain);
    
    // Assert
    assertThat(response.getStatus()).isEqualTo(HttpServletResponse.SC_UNAUTHORIZED);
}
```

### 1.4 Expired Token — Returns 401

```java
@Test
void shouldReturn401_whenTokenIsExpired() {
    // Arrange
    String token = generateExpiredToken(UUID.randomUUID().toString(), "BORROWER");
    
    MockHttpServletRequest request = new MockHttpServletRequest();
    request.addHeader("Authorization", "Bearer " + token);
    
    // Act
    filter.doFilterInternal(request, response, chain);
    
    // Assert
    assertThat(response.getStatus()).isEqualTo(HttpServletResponse.SC_UNAUTHORIZED);
}
```

### 1.5 Token Signed with Wrong Secret — Returns 401

```java
@Test
void shouldReturn401_whenTokenSignedWithWrongSecret() {
    // Arrange
    String wrongSecret = "wrong-secret-key-that-is-different";
    String token = generateTokenWithSecret(UUID.randomUUID().toString(), "BORROWER", wrongSecret);
    
    MockHttpServletRequest request = new MockHttpServletRequest();
    request.addHeader("Authorization", "Bearer " + token);
    
    // Act
    filter.doFilterInternal(request, response, chain);
    
    // Assert
    assertThat(response.getStatus()).isEqualTo(HttpServletResponse.SC_UNAUTHORIZED);
}
```

### 1.6 Token Missing Role Claim — Returns 401

```java
@Test
void shouldReturn401_whenTokenMissingRoleClaim() {
    // Arrange
    String token = Jwts.builder()
        .subject(UUID.randomUUID().toString())
        .issuedAt(new Date())
        .expiration(new Date(System.currentTimeMillis() + 900000))
        .signWith(jwtKey)
        .compact(); // No role claim
    
    MockHttpServletRequest request = new MockHttpServletRequest();
    request.addHeader("Authorization", "Bearer " + token);
    
    // Act
    filter.doFilterInternal(request, response, chain);
    
    // Assert
    assertThat(response.getStatus()).isEqualTo(HttpServletResponse.SC_UNAUTHORIZED);
}
```

### 1.7 Bearer Prefix Case Insensitive

```java
@Test
void shouldAcceptBearerToken_withLowercaseBearerPrefix() {
    // Arrange
    String userId = UUID.randomUUID().toString();
    String token = generateTestToken(userId, "OFFICER");
    
    MockHttpServletRequest request = new MockHttpServletRequest();
    request.addHeader("Authorization", "bearer " + token);
    
    // Act
    filter.doFilterInternal(request, response, chain);
    
    // Assert
    UserContext ctx = UserContext.getCurrent();
    assertThat(ctx.getUserId()).isEqualTo(userId);
    assertThat(ctx.getRole()).isEqualTo("OFFICER");
}
```

### 1.8 Clears User Context After Request

```java
@Test
void shouldClearUserContext_afterRequestCompletes() {
    // Arrange
    String token = generateTestToken(UUID.randomUUID().toString(), "BORROWER");
    MockHttpServletRequest request = new MockHttpServletRequest();
    request.addHeader("Authorization", "Bearer " + token);
    
    // Act
    filter.doFilterInternal(request, response, chain);
    
    // Assert
    assertThat(UserContext.getCurrent()).isNull();
}
```

### 1.9 PermitAll Endpoints — Bypass Filter

```java
@Test
void shouldBypassFilter_forPermitAllEndpoints() {
    // Arrange
    MockHttpServletRequest request = new MockHttpServletRequest();
    request.setRequestURI("/api/v1/auth/login");
    // No Authorization header
    
    // Act
    filter.doFilterInternal(request, response, chain);
    
    // Assert
    assertThat(response.getStatus()).isEqualTo(HttpServletResponse.SC_OK);
    assertThat(chain.wasCalled()).isTrue();
}
```

---

## 2. BFF Token Generation Tests

**File:** `frontend/src/lib/__tests__/token.test.ts`

### 2.1 Generates Valid JWT

```typescript
import { generateBffToken, verifyBffToken } from "@/lib/token";

describe("generateBffToken", () => {
  it("should generate a valid JWT token", () => {
    // Arrange
    const userId = "user-123";
    const role = "BORROWER";

    // Act
    const token = generateBffToken(userId, role);

    // Assert
    expect(token).toBeDefined();
    expect(typeof token).toBe("string");
    expect(token.split(".")).toHaveLength(3); // JWT has 3 parts
  });

  it("should include userId as subject claim", () => {
    // Arrange
    const userId = "user-abc-123";
    const role = "BORROWER";

    // Act
    const token = generateBffToken(userId, role);
    const payload = verifyBffToken(token);

    // Assert
    expect(payload.sub).toBe(userId);
  });

  it("should include role claim", () => {
    // Arrange
    const userId = "user-123";
    const role = "OFFICER";

    // Act
    const token = generateBffToken(userId, role);
    const payload = verifyBffToken(token);

    // Assert
    expect(payload.role).toBe("OFFICER");
  });

  it("should set expiration to 15 minutes", () => {
    // Arrange
    const userId = "user-123";
    const role = "BORROWER";
    const now = Math.floor(Date.now() / 1000);

    // Act
    const token = generateBffToken(userId, role);
    const payload = verifyBffToken(token);

    // Assert
    const expectedExpiry = now + 15 * 60; // 15 minutes
    expect(payload.exp).toBeGreaterThanOrEqual(expectedExpiry - 5);
    expect(payload.exp).toBeLessThanOrEqual(expectedExpiry + 5);
  });
});
```

### 2.2 Token Verification

```typescript
describe("verifyBffToken", () => {
  it("should return decoded payload for valid token", () => {
    // Arrange
    const token = generateBffToken("user-123", "BORROWER");

    // Act
    const payload = verifyBffToken(token);

    // Assert
    expect(payload).toMatchObject({
      sub: "user-123",
      role: "BORROWER",
    });
  });

  it("should throw error for expired token", () => {
    // Arrange
    const expiredToken = generateExpiredToken("user-123", "BORROWER");

    // Act & Assert
    expect(() => verifyBffToken(expiredToken)).toThrow("Token expired");
  });

  it("should throw error for invalid signature", () => {
    // Arrange
    const invalidToken = "eyJhbGciOiJIUzI1NiJ9.eyJzdWIiOiJ1c2VyLTEyMyJ9.wrong-signature";

    // Act & Assert
    expect(() => verifyBffToken(invalidToken)).toThrow("Invalid token");
  });

  it("should throw error for malformed token", () => {
    // Act & Assert
    expect(() => verifyBffToken("not-a-jwt")).toThrow("Invalid token");
  });
});
```

### 2.3 Token with Shared Secret

```typescript
describe("JWT Secret Configuration", () => {
  it("should use BFF_JWT_SECRET from environment", () => {
    // Arrange
    process.env.BFF_JWT_SECRET = "test-secret";

    // Act
    const token = generateBffToken("user-123", "BORROWER");

    // Assert
    expect(token).toBeDefined();
    // Token should be verifiable with the same secret
    const payload = verifyBffToken(token);
    expect(payload.sub).toBe("user-123");
  });

  it("should throw error when BFF_JWT_SECRET is not set", () => {
    // Arrange
    delete process.env.BFF_JWT_SECRET;

    // Act & Assert
    expect(() => generateBffToken("user-123", "BORROWER")).toThrow(
      "BFF_JWT_SECRET environment variable is required"
    );
  });
});
```

---

## 3. Proxy Route Tests — Borrower

**File:** `frontend/src/app/api/proxy/borrower/__tests__/route.test.ts`

### 3.1 Authentication Check

```typescript
import { GET, POST } from "../applications/route";
import { createMockRequest, createMockSession } from "@/lib/__test-utils__";

describe("Borrower Proxy Routes", () => {
  describe("GET /api/proxy/borrower/applications", () => {
    it("should return 401 when session is missing", async () => {
      // Arrange
      const request = createMockRequest();
      vi.mock("@/lib/auth", () => ({
        auth: {
          api: {
            getSession: vi.fn().mockResolvedValue(null),
          },
        },
      }));

      // Act
      const response = await GET(request);

      // Assert
      expect(response.status).toBe(401);
      const body = await response.json();
      expect(body.error).toBe("Unauthorized");
    });

    it("should return 401 when session has no user id", async () => {
      // Arrange
      const request = createMockRequest();
      vi.mock("@/lib/auth", () => ({
        auth: {
          api: {
            getSession: vi.fn().mockResolvedValue({ user: {} }),
          },
        },
      }));

      // Act
      const response = await GET(request);

      // Assert
      expect(response.status).toBe(401);
    });

    it("should return 403 when user role is not BORROWER", async () => {
      // Arrange
      const request = createMockRequest();
      vi.mock("@/lib/auth", () => ({
        auth: {
          api: {
            getSession: vi.fn().mockResolvedValue(
              createMockSession({ role: "OFFICER" })
            ),
          },
        },
      }));

      // Act
      const response = await GET(request);

      // Assert
      expect(response.status).toBe(403);
      const body = await response.json();
      expect(body.error).toBe("Forbidden");
    });
  });
});
```

### 3.2 Token Generation and Forwarding

```typescript
describe("Token Generation", () => {
  it("should generate Bearer token with userId and role", async () => {
    // Arrange
    const session = createMockSession({
      userId: "user-123",
      role: "BORROWER",
    });
    const request = createMockRequest();

    vi.mock("@/lib/auth", () => ({
      auth: {
        api: {
          getSession: vi.fn().mockResolvedValue(session),
        },
      },
    }));

    vi.mock("@/lib/token", () => ({
      generateBffToken: vi.fn().mockReturnValue("mock-jwt-token"),
    }));

    // Act
    await GET(request);

    // Assert
    expect(generateBffToken).toHaveBeenCalledWith("user-123", "BORROWER");
  });

  it("should forward request to Spring Boot with Bearer token", async () => {
    // Arrange
    const session = createMockSession({ userId: "user-123", role: "BORROWER" });
    const request = createMockRequest();

    vi.mock("@/lib/auth", () => ({
      auth: {
        api: {
          getSession: vi.fn().mockResolvedValue(session),
        },
      },
    }));

    vi.mock("@/lib/token", () => ({
      generateBffToken: vi.fn().mockReturnValue("mock-jwt-token"),
    }));

    const fetchSpy = vi.spyOn(global, "fetch").mockResolvedValue(
      new Response(JSON.stringify([]), { status: 200 })
    );

    // Act
    await GET(request);

    // Assert
    expect(fetchSpy).toHaveBeenCalledWith(
      expect.stringContaining("/api/v1/applications"),
      expect.objectContaining({
        headers: expect.objectContaining({
          Authorization: "Bearer mock-jwt-token",
        }),
      })
    );
  });
});
```

### 3.3 Borrower Application Scoping

```typescript
describe("Borrower Application Scoping", () => {
  it("should scope applications to authenticated user's ID", async () => {
    // Arrange
    const userId = "borrower-456";
    const session = createMockSession({ userId, role: "BORROWER" });
    const request = createMockRequest();

    vi.mock("@/lib/auth", () => ({
      auth: {
        api: {
          getSession: vi.fn().mockResolvedValue(session),
        },
      },
    }));

    vi.mock("@/lib/token", () => ({
      generateBffToken: vi.fn().mockReturnValue("mock-jwt-token"),
    }));

    const fetchSpy = vi.spyOn(global, "fetch").mockResolvedValue(
      new Response(JSON.stringify([]), { status: 200 })
    );

    // Act
    await GET(request);

    // Assert
    expect(fetchSpy).toHaveBeenCalledWith(
      expect.stringContaining(`/api/v1/applications?userId=${userId}`),
      expect.any(Object)
    );
  });

  it("should not allow borrower to access other user's application", async () => {
    // Arrange
    const userId = "borrower-456";
    const otherAppId = "app-other-789";
    const session = createMockSession({ userId, role: "BORROWER" });
    const request = createMockRequest({ params: { id: otherAppId } });

    vi.mock("@/lib/auth", () => ({
      auth: {
        api: {
          getSession: vi.fn().mockResolvedValue(session),
        },
      },
    }));

    vi.mock("@/lib/token", () => ({
      generateBffToken: vi.fn().mockReturnValue("mock-jwt-token"),
    }));

    vi.spyOn(global, "fetch").mockResolvedValue(
      new Response(JSON.stringify({ error: "Not found" }), { status: 404 })
    );

    // Act
    const response = await GET(request, { params: { id: otherAppId } });

    // Assert
    expect(response.status).toBe(404);
  });
});
```

### 3.4 POST — Create Application

```typescript
describe("POST /api/proxy/borrower/applications", () => {
  it("should forward application creation to Spring Boot", async () => {
    // Arrange
    const session = createMockSession({ userId: "user-123", role: "BORROWER" });
    const applicationData = {
      track: "BUSINESS",
      formData: { projectName: "Test Project" },
    };
    const request = createMockRequest({
      method: "POST",
      body: applicationData,
    });

    vi.mock("@/lib/auth", () => ({
      auth: {
        api: {
          getSession: vi.fn().mockResolvedValue(session),
        },
      },
    }));

    vi.mock("@/lib/token", () => ({
      generateBffToken: vi.fn().mockReturnValue("mock-jwt-token"),
    }));

    const mockResponse = {
      id: "new-app-123",
      status: "initial",
      ...applicationData,
    };

    vi.spyOn(global, "fetch").mockResolvedValue(
      new Response(JSON.stringify(mockResponse), { status: 201 })
    );

    // Act
    const response = await POST(request);

    // Assert
    expect(response.status).toBe(201);
    const body = await response.json();
    expect(body.id).toBe("new-app-123");
  });

  it("should inject userId into request body", async () => {
    // Arrange
    const userId = "user-123";
    const session = createMockSession({ userId, role: "BORROWER" });
    const request = createMockRequest({
      method: "POST",
      body: { track: "BUSINESS" },
    });

    vi.mock("@/lib/auth", () => ({
      auth: {
        api: {
          getSession: vi.fn().mockResolvedValue(session),
        },
      },
    }));

    vi.mock("@/lib/token", () => ({
      generateBffToken: vi.fn().mockReturnValue("mock-jwt-token"),
    }));

    const fetchSpy = vi.spyOn(global, "fetch").mockResolvedValue(
      new Response(JSON.stringify({ id: "new-123" }), { status: 201 })
    );

    // Act
    await POST(request);

    // Assert
    const forwardedBody = JSON.parse(fetchSpy.mock.calls[0][1].body);
    expect(forwardedBody.userId).toBe(userId);
  });
});
```

---

## 4. Proxy Route Tests — Officer

**File:** `frontend/src/app/api/proxy/officer/__tests__/route.test.ts`

### 4.1 Role Check

```typescript
import { GET } from "../applications/route";
import { createMockRequest, createMockSession } from "@/lib/__test-utils__";

describe("Officer Proxy Routes", () => {
  describe("GET /api/proxy/officer/applications", () => {
    it("should return 401 when session is missing", async () => {
      // Arrange
      const request = createMockRequest();
      vi.mock("@/lib/auth", () => ({
        auth: {
          api: {
            getSession: vi.fn().mockResolvedValue(null),
          },
        },
      }));

      // Act
      const response = await GET(request);

      // Assert
      expect(response.status).toBe(401);
    });

    it("should return 403 when user role is not OFFICER", async () => {
      // Arrange
      const request = createMockRequest();
      vi.mock("@/lib/auth", () => ({
        auth: {
          api: {
            getSession: vi.fn().mockResolvedValue(
              createMockSession({ role: "BORROWER" })
            ),
          },
        },
      }));

      // Act
      const response = await GET(request);

      // Assert
      expect(response.status).toBe(403);
      const body = await response.json();
      expect(body.error).toBe("Forbidden");
    });

    it("should allow OFFICER role to access", async () => {
      // Arrange
      const session = createMockSession({ userId: "officer-1", role: "OFFICER" });
      const request = createMockRequest();

      vi.mock("@/lib/auth", () => ({
        auth: {
          api: {
            getSession: vi.fn().mockResolvedValue(session),
          },
        },
      }));

      vi.mock("@/lib/token", () => ({
        generateBffToken: vi.fn().mockReturnValue("mock-jwt-token"),
      }));

      vi.spyOn(global, "fetch").mockResolvedValue(
        new Response(JSON.stringify([]), { status: 200 })
      );

      // Act
      const response = await GET(request);

      // Assert
      expect(response.status).toBe(200);
    });
  });
});
```

### 4.2 Officer Application Access

```typescript
describe("Officer Application Access", () => {
  it("should not scope applications to officer's user ID", async () => {
    // Arrange
    const session = createMockSession({ userId: "officer-1", role: "OFFICER" });
    const request = createMockRequest();

    vi.mock("@/lib/auth", () => ({
      auth: {
        api: {
          getSession: vi.fn().mockResolvedValue(session),
        },
      },
    }));

    vi.mock("@/lib/token", () => ({
      generateBffToken: vi.fn().mockReturnValue("mock-jwt-token"),
    }));

    const fetchSpy = vi.spyOn(global, "fetch").mockResolvedValue(
      new Response(JSON.stringify([]), { status: 200 })
    );

    // Act
    await GET(request);

    // Assert
    // Officer should see all applications, not just their own
    expect(fetchSpy).toHaveBeenCalledWith(
      expect.stringContaining("/api/v1/applications"),
      expect.any(Object)
    );
    // Should NOT have userId filter
    expect(fetchSpy.mock.calls[0][0]).not.toContain("userId=");
  });

  it("should support status filter for officer queue", async () => {
    // Arrange
    const session = createMockSession({ userId: "officer-1", role: "OFFICER" });
    const request = createMockRequest({ searchParams: { status: "assessed" } });

    vi.mock("@/lib/auth", () => ({
      auth: {
        api: {
          getSession: vi.fn().mockResolvedValue(session),
        },
      },
    }));

    vi.mock("@/lib/token", () => ({
      generateBffToken: vi.fn().mockReturnValue("mock-jwt-token"),
    }));

    vi.spyOn(global, "fetch").mockResolvedValue(
      new Response(JSON.stringify([]), { status: 200 })
    );

    // Act
    await GET(request);

    // Assert
    expect(fetchSpy.mock.calls[0][0]).toContain("status=assessed");
  });

  it("should allow officer to make decisions", async () => {
    // Arrange
    const session = createMockSession({ userId: "officer-1", role: "OFFICER" });
    const appId = "app-123";
    const decision = { type: "APPROVED", reason: "" };
    const request = createMockRequest({
      method: "POST",
      params: { id: appId },
      body: decision,
    });

    vi.mock("@/lib/auth", () => ({
      auth: {
        api: {
          getSession: vi.fn().mockResolvedValue(session),
        },
      },
    }));

    vi.mock("@/lib/token", () => ({
      generateBffToken: vi.fn().mockReturnValue("mock-jwt-token"),
    }));

    vi.spyOn(global, "fetch").mockResolvedValue(
      new Response(JSON.stringify({ success: true }), { status: 200 })
    );

    // Act
    const response = await POST(request, { params: { id: appId } });

    // Assert
    expect(response.status).toBe(200);
    expect(fetchSpy).toHaveBeenCalledWith(
      expect.stringContaining(`/api/v1/applications/${appId}/decision`),
      expect.objectContaining({ method: "POST" })
    );
  });
});
```

---

## 5. API Client Tests (Zod Validation)

**File:** `frontend/src/lib/__tests__/api-client.test.ts`

### 5.1 Response Validation

```typescript
import { getApplications, getApplicationById, createApplication } from "@/lib/api-client";

describe("API Client — Zod Validation", () => {
  beforeEach(() => {
    vi.mock("next/navigation", () => ({
      useRouter: vi.fn(),
    }));
  });

  describe("getApplications", () => {
    it("should return validated applications array", async () => {
      // Arrange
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

      // Act
      const result = await getApplications();

      // Assert
      expect(result).toHaveLength(1);
      expect(result[0].id).toBe("1");
    });

    it("should throw error when response is not an array", async () => {
      // Arrange
      vi.spyOn(global, "fetch").mockResolvedValue(
        new Response(JSON.stringify({ error: "Server error" }), { status: 200 })
      );

      // Act & Assert
      await expect(getApplications()).rejects.toThrow("Invalid response format");
    });

    it("should throw error when application has missing required fields", async () => {
      // Arrange
      const invalidApplication = [
        {
          id: "1",
          // Missing required fields
        },
      ];

      vi.spyOn(global, "fetch").mockResolvedValue(
        new Response(JSON.stringify(invalidApplication), { status: 200 })
      );

      // Act & Assert
      await expect(getApplications()).rejects.toThrow("Invalid response format");
    });
  });

  describe("getApplicationById", () => {
    it("should return validated application", async () => {
      // Arrange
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

      // Act
      const result = await getApplicationById("1");

      // Assert
      expect(result.id).toBe("1");
    });

    it("should throw error when application not found", async () => {
      // Arrange
      vi.spyOn(global, "fetch").mockResolvedValue(
        new Response(JSON.stringify({ error: "Not found" }), { status: 404 })
      );

      // Act & Assert
      await expect(getApplicationById("999")).rejects.toThrow("Application not found");
    });
  });

  describe("createApplication", () => {
    it("should send validated request and return created application", async () => {
      // Arrange
      const input = {
        track: "BUSINESS",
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

      // Act
      const result = await createApplication(input);

      // Assert
      expect(result.id).toBe("new-123");
    });

    it("should throw error when request body is invalid", async () => {
      // Arrange
      const invalidInput = {
        track: "INVALID_TRACK",
      };

      // Act & Assert
      await expect(createApplication(invalidInput)).rejects.toThrow("Invalid input");
    });
  });
});
```

### 5.2 Error Handling

```typescript
describe("API Client — Error Handling", () => {
  it("should handle network errors", async () => {
    // Arrange
    vi.spyOn(global, "fetch").mockRejectedValue(new Error("Network error"));

    // Act & Assert
    await expect(getApplications()).rejects.toThrow("Network error");
  });

  it("should handle 401 Unauthorized", async () => {
    // Arrange
    vi.spyOn(global, "fetch").mockResolvedValue(
      new Response(JSON.stringify({ error: "Unauthorized" }), { status: 401 })
    );

    // Act & Assert
    await expect(getApplications()).rejects.toThrow("Unauthorized");
  });

  it("should handle 403 Forbidden", async () => {
    // Arrange
    vi.spyOn(global, "fetch").mockResolvedValue(
      new Response(JSON.stringify({ error: "Forbidden" }), { status: 403 })
    );

    // Act & Assert
    await expect(getApplications()).rejects.toThrow("Forbidden");
  });

  it("should handle 500 Server Error", async () => {
    // Arrange
    vi.spyOn(global, "fetch").mockResolvedValue(
      new Response(JSON.stringify({ error: "Internal server error" }), { status: 500 })
    );

    // Act & Assert
    await expect(getApplications()).rejects.toThrow("Internal server error");
  });
});
```

---

## 6. Integration / E2E Tests

### 6.1 Full Auth Flow — Borrower

```typescript
describe("E2E: Borrower Auth Flow", () => {
  it("should complete full authentication and proxy flow", async () => {
    // Step 1: User logs in via BetterAuth
    const loginResponse = await request(app)
      .post("/api/auth/login")
      .send({ email: "borrower@test.com", password: "password123" });

    expect(loginResponse.status).toBe(200);
    const sessionCookie = loginResponse.headers["set-cookie"];

    // Step 2: Call proxy route with session
    const proxyResponse = await request(app)
      .get("/api/proxy/borrower/applications")
      .set("Cookie", sessionCookie);

    expect(proxyResponse.status).toBe(200);
    expect(Array.isArray(proxyResponse.body)).toBe(true);

    // Step 3: Verify response contains only borrower's applications
    proxyResponse.body.forEach((app: any) => {
      expect(app.userId).toBe(loginResponse.body.userId);
    });
  });
});
```

### 6.2 Full Auth Flow — Officer

```typescript
describe("E2E: Officer Auth Flow", () => {
  it("should complete full authentication and proxy flow", async () => {
    // Step 1: Officer logs in (seeded account)
    const loginResponse = await request(app)
      .post("/api/auth/login")
      .send({ email: "officer@test.com", password: "password123" });

    expect(loginResponse.status).toBe(200);
    expect(loginResponse.body.role).toBe("OFFICER");

    const sessionCookie = loginResponse.headers["set-cookie"];

    // Step 2: Call officer proxy route
    const proxyResponse = await request(app)
      .get("/api/proxy/officer/applications")
      .set("Cookie", sessionCookie);

    expect(proxyResponse.status).toBe(200);
    expect(Array.isArray(proxyResponse.body)).toBe(true);

    // Step 3: Officer can access any application
    if (proxyResponse.body.length > 0) {
      const appId = proxyResponse.body[0].id;
      const detailResponse = await request(app)
        .get(`/api/proxy/officer/applications/${appId}`)
        .set("Cookie", sessionCookie);

      expect(detailResponse.status).toBe(200);
    }
  });
});
```

### 6.3 Token Propagation — Spring Boot Validation

```typescript
describe("E2E: Token Propagation to Spring Boot", () => {
  it("should forward valid JWT to Spring Boot and get authorized response", async () => {
    // Arrange
    const userId = "user-123";
    const role = "BORROWER";
    const bffToken = generateBffToken(userId, role);

    // Act - Call Spring Boot directly with BFF token
    const response = await fetch("http://localhost:8080/api/v1/applications", {
      headers: {
        Authorization: `Bearer ${bffToken}`,
      },
    });

    // Assert
    expect(response.status).toBe(200);
  });

  it("should reject request with invalid token at Spring Boot", async () => {
    // Act
    const response = await fetch("http://localhost:8080/api/v1/applications", {
      headers: {
        Authorization: "Bearer invalid-token",
      },
    });

    // Assert
    expect(response.status).toBe(401);
  });
});
```

### 6.4 Role-Based Access Control — End to End

```typescript
describe("E2E: Role-Based Access Control", () => {
  it("should deny borrower access to officer endpoints", async () => {
    // Arrange
    const borrowerToken = generateBffToken("borrower-1", "BORROWER");

    // Act
    const response = await fetch("http://localhost:8080/api/v1/applications?status=assessed", {
      headers: {
        Authorization: `Bearer ${borrowerToken}`,
      },
    });

    // Assert - Should be denied or return empty (scoped to borrower)
    expect(response.status).toBe(403);
  });

  it("should allow officer access to all applications", async () => {
    // Arrange
    const officerToken = generateBffToken("officer-1", "OFFICER");

    // Act
    const response = await fetch("http://localhost:8080/api/v1/applications", {
      headers: {
        Authorization: `Bearer ${officerToken}`,
      },
    });

    // Assert
    expect(response.status).toBe(200);
  });
});
```

---

## Test Configuration

### Frontend (Vitest)

**File:** `frontend/vitest.config.ts`

```typescript
import { defineConfig } from "vitest/config";
import react from "@vitejs/plugin-react";
import path from "path";

export default defineConfig({
  plugins: [react()],
  test: {
    environment: "jsdom",
    globals: true,
    setupFiles: ["./src/lib/__tests__/setup.ts"],
  },
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
  },
});
```

### Frontend Test Setup

**File:** `frontend/src/lib/__tests__/setup.ts`

```typescript
import { vi } from "vitest";

// Mock environment variables
process.env.BFF_JWT_SECRET = "test-secret-for-testing-only";
process.env.BACKEND_URL = "http://localhost:8080";

// Clean up after each test
afterEach(() => {
  vi.restoreAllMocks();
});
```

### Frontend Test Utilities

**File:** `frontend/src/lib/__test-utils__.ts`

```typescript
import { vi } from "vitest";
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
```

### Backend (JUnit 5 + Mockito)

**File:** `loan-risk-backend/spring-boot-service/src/test/java/com/microfinance/loanrisk/config/JwtAuthFilterTest.java`

```java
package com.microfinance.loanrisk.config;

import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.security.Keys;
import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.mock.web.MockHttpServletRequest;
import org.springframework.mock.web.MockHttpServletResponse;

import javax.crypto.SecretKey;
import java.io.IOException;
import java.nio.charset.StandardCharsets;
import java.util.Date;
import java.util.UUID;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class JwtAuthFilterTest {

    private JwtAuthFilter filter;

    @Mock
    private FilterChain chain;

    private MockHttpServletResponse response;
    private SecretKey jwtKey;
    private static final String TEST_SECRET = "test-secret-key-for-jwt-signing-that-is-long-enough";

    @BeforeEach
    void setUp() {
        jwtKey = Keys.hmacShaKeyFor(TEST_SECRET.getBytes(StandardCharsets.UTF_8));
        filter = new JwtAuthFilter(TEST_SECRET);
        response = new MockHttpServletResponse();
    }

    // Tests from Section 1 would go here
    // ...

    private String generateTestToken(String userId, String role) {
        Date now = new Date();
        Date expiry = new Date(now.getTime() + 900000); // 15 minutes

        return Jwts.builder()
                .subject(userId)
                .claim("role", role)
                .issuedAt(now)
                .expiration(expiry)
                .signWith(jwtKey)
                .compact();
    }

    private String generateExpiredToken(String userId, String role) {
        Date now = new Date();
        Date past = new Date(now.getTime() - 1000); // 1 second ago

        return Jwts.builder()
                .subject(userId)
                .claim("role", role)
                .issuedAt(past)
                .expiration(past)
                .signWith(jwtKey)
                .compact();
    }

    private String generateTokenWithSecret(String userId, String role, String secret) {
        SecretKey key = Keys.hmacShaKeyFor(secret.getBytes(StandardCharsets.UTF_8));
        Date now = new Date();
        Date expiry = new Date(now.getTime() + 900000);

        return Jwts.builder()
                .subject(userId)
                .claim("role", role)
                .issuedAt(now)
                .expiration(expiry)
                .signWith(key)
                .compact();
    }
}
```

---

## Test Execution Commands

### Frontend Tests

```bash
# Install Vitest (if not already installed)
cd frontend && npm install -D vitest @testing-library/react @testing-library/jest-dom

# Run all tests
npm run test

# Run tests in watch mode
npm run test:watch

# Run tests with coverage
npm run test:coverage

# Run specific test file
npm run test -- src/lib/__tests__/token.test.ts
```

### Backend Tests

```bash
# Run all tests
cd loan-risk-backend/spring-boot-service && mvn test

# Run specific test class
mvn test -Dtest=JwtAuthFilterTest

# Run with coverage
mvn test jacoco:report
```

---

## Implementation Order (TDD Red-Green-Refactor)

### Sprint 1: Backend Auth Filter
1. **RED:** Write `JwtAuthFilterTest.java` — all tests should fail
2. **GREEN:** Implement `JwtAuthFilter.java` and `UserContext.java`
3. **REFACTOR:** Clean up, extract constants

### Sprint 2: BFF Token Generation
1. **RED:** Write `token.test.ts` — all tests should fail
2. **GREEN:** Implement `lib/token.ts`
3. **REFACTOR:** Add error handling, validation

### Sprint 3: Proxy Routes
1. **RED:** Write proxy route tests — all tests should fail
2. **GREEN:** Implement proxy routes with auth checks
3. **REFACTOR:** Extract common proxy logic

### Sprint 4: API Client
1. **RED:** Write `api-client.test.ts` — all tests should fail
2. **GREEN:** Implement `lib/api-client.ts` with Zod schemas
3. **REFACTOR:** Add retry logic, better error messages

### Sprint 5: Integration Tests
1. **RED:** Write E2E tests — all tests should fail
2. **GREEN:** Ensure all components work together
3. **REFACTOR:** Optimize, add logging

---

## Acceptance Criteria Checklist

- [ ] BFF proxy routes under `/app/api/proxy/` that forward to Spring Boot endpoints
- [ ] Each proxy route reads the BetterAuth session server-side
- [ ] Bearer token attached to outbound requests to Spring Boot
- [ ] Token contains `userId` and `role` claims (JWT, 15-minute expiration)
- [ ] Spring Boot auth filter validates the Bearer token on every request
- [ ] Auth filter extracts userId and role, stores in request context
- [ ] Requests without a valid Bearer token return 401 Unauthorized
- [ ] Borrower proxy routes check `role == 'BORROWER'` and scope queries to userId
- [ ] Officer proxy routes check `role == 'OFFICER'`
- [ ] Typed API client (`/lib/api-client.ts`) calls the BFF proxy routes with Zod validation
- [ ] All tests pass (frontend and backend)
- [ ] Test coverage meets minimum threshold (80%+)

---

*End of TDD Test Specification*
