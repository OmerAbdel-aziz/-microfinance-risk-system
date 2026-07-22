# OZO-30 Builder Session Prompt

## Context

You are implementing **OZO-30: BFF Proxy Routes & Auth Filter** for the Microfinance Risk System. This is the integration layer between the Next.js frontend and Spring Boot backend — every subsequent feature slice depends on it.

**Repository:** `C:\Users\user\emdash\worktrees\microfinance-risk-system\omercode3\ozo-30-5-bff-proxy-routes-auth-filter`

**TDD Test Specification:** `docs/tests/OZO-30-TDD-TESTS.md` — read this first, it contains all tests to implement.

---

## Architecture Summary

```
Frontend (Next.js + BetterAuth)
    ↓ reads session server-side
    ↓ generates BFF JWT (userId + role, 15-min expiry)
    ↓ forwards with Authorization: Bearer <token>
Backend (Spring Boot)
    ↓ JwtAuthFilter validates token
    ↓ extracts userId/role into UserContext
    ↓ controllers use UserContext for scoping
```

**Shared JWT Secret:** `jwt.secret` in `application.properties` / `BFF_JWT_SECRET` env var — same value.

---

## Implementation Tasks (TDD Order)

### Phase 1: Backend Auth Filter

**Files to create:**
- `loan-risk-backend/spring-boot-service/src/main/java/com/microfinance/loanrisk/config/JwtAuthFilter.java`
- `loan-risk-backend/spring-boot-service/src/main/java/com/microfinance/loanrisk/config/UserContext.java`

**Files to modify:**
- `loan-risk-backend/spring-boot-service/src/main/java/com/microfinance/loanrisk/config/SecurityConfig.java`

**Behavior:**
1. Extract `Authorization: Bearer <token>` header
2. Validate JWT using `jwt.secret` from properties
3. Extract `sub` (userId) and `role` claim
4. Store in `UserContext` (ThreadLocal)
5. Return 401 if missing/invalid/expired
6. Clear context after request (finally block)
7. PermitAll endpoints bypass filter (`/api/v1/auth/**`, `/api/v1/users/**`, `/health`)

### Phase 2: BFF Token Generation

**Files to create:**
- `frontend/src/lib/token.ts`

**Behavior:**
1. Read `BFF_JWT_SECRET` from env (throw if missing)
2. Generate JWT with `sub` (userId), `role` claim
3. Set expiration to 15 minutes
4. Sign with HMAC-SHA256 using the shared secret
5. Export `generateBffToken(userId, role)` and `verifyBffToken(token)`

### Phase 3: Proxy Routes

**Files to create:**
- `frontend/src/app/api/proxy/borrower/applications/route.ts`
- `frontend/src/app/api/proxy/borrower/applications/[id]/route.ts`
- `frontend/src/app/api/proxy/officer/applications/route.ts`
- `frontend/src/app/api/proxy/officer/applications/[id]/route.ts`
- `frontend/src/app/api/proxy/officer/applications/[id]/decision/route.ts`

**Behavior - Borrower Routes:**
1. Read session via `auth.api.getSession()`
2. Return 401 if no session/user.id
3. Return 403 if role !== 'BORROWER'
4. Generate BFF token with userId + role
5. Forward request to `BACKEND_URL/api/v1/applications` with Bearer header
6. Scope queries to userId (add `?userId=<id>` or inject into body)

**Behavior - Officer Routes:**
1. Read session via `auth.api.getSession()`
2. Return 401 if no session/user.id
3. Return 403 if role !== 'OFFICER'
4. Generate BFF token with userId + role
5. Forward request to `BACKEND_URL/api/v1/applications` with Bearer header
6. Do NOT scope to userId — officer sees all applications
7. Support status filter: `?status=assessed`

### Phase 4: Spring Boot Application Controller

**Files to create:**
- `loan-risk-backend/spring-boot-service/src/main/java/com/microfinance/loanrisk/controller/ApplicationController.java`
- `loan-risk-backend/spring-boot-service/src/main/java/com/microfinance/loanrisk/dto/ApplicationResponse.java`
- `loan-risk-backend/spring-boot-service/src/main/java/com/microfinance/loanrisk/dto/CreateApplicationRequest.java`
- `loan-risk-backend/spring-boot-service/src/main/java/com/microfinance/loanrisk/dto/DecisionRequest.java`

**Endpoints:**
- `GET /api/v1/applications` — list (scoped by role from UserContext)
- `GET /api/v1/applications/{id}` — get by ID
- `POST /api/v1/applications` — create
- `POST /api/v1/applications/{id}/decision` — officer decision

### Phase 5: Typed API Client

**Files to create:**
- `frontend/src/lib/api-client.ts`

**Behavior:**
1. Call BFF proxy routes (`/api/proxy/borrower/...` or `/api/proxy/officer/...`)
2. Validate responses with Zod schemas
3. Handle errors (401, 403, 404, 500)
4. Export typed functions: `getApplications()`, `getApplicationById(id)`, `createApplication(data)`, `getOfficerQueue()`, `makeDecision(id, decision)`

### Phase 6: Test Infrastructure

**Files to create:**
- `frontend/vitest.config.ts`
- `frontend/src/lib/__tests__/setup.ts`
- `frontend/src/lib/__test-utils__.ts`
- `frontend/src/lib/__tests__/token.test.ts`
- `frontend/src/app/api/proxy/borrower/__tests__/route.test.ts`
- `frontend/src/app/api/proxy/officer/__tests__/route.test.ts`
- `frontend/src/lib/__tests__/api-client.test.ts`
- `loan-risk-backend/spring-boot-service/src/test/java/com/microfinance/loanrisk/config/JwtAuthFilterTest.java`

**Add to `frontend/package.json`:**
```json
{
  "scripts": {
    "test": "vitest run",
    "test:watch": "vitest",
    "test:coverage": "vitest run --coverage"
  },
  "devDependencies": {
    "vitest": "^3.2.1",
    "@vitejs/plugin-react": "^4.5.2",
    "jsdom": "^26.1.0"
  }
}
```

---

## Key Constraints

1. **JWT Secret:** Same value for BFF and Spring Boot (`jwt.secret` = `BFF_JWT_SECRET`)
2. **Token Expiration:** 15 minutes
3. **Existing Routes:** Use existing `/api/applications/` patterns, don't create new proxy catch-all
4. **Auth Library:** BetterAuth (not NextAuth) — use `auth.api.getSession({ headers })`
5. **Spring Boot Version:** 3.3.2, Java 21
6. **Frontend:** Next.js 16.2.10, React 19

---

## Environment Variables

```bash
# Frontend (.env.local)
BFF_JWT_SECRET=your-shared-secret-here
BACKEND_URL=http://localhost:8080
BETTER_AUTH_URL=http://localhost:3000
BETTER_AUTH_SECRET=your-better-auth-secret
DATABASE_URL=postgresql://postgres:postgres@localhost:5432/microfinance

# Backend (application.properties)
jwt.secret=${BFF_JWT_SECRET:default-dev-secret}
jwt.expiration-ms=900000  # 15 minutes
```

---

## Verification Steps

1. **Backend tests pass:** `cd loan-risk-backend/spring-boot-service && mvn test`
2. **Frontend tests pass:** `cd frontend && npm run test`
3. **Manual verification:**
   - Start backend: `cd loan-risk-backend/spring-boot-service && mvn spring-boot:run`
   - Start frontend: `cd frontend && npm run dev`
   - Login as borrower → call `/api/proxy/borrower/applications` → see only own applications
   - Login as officer → call `/api/proxy/officer/applications` → see all applications
   - Call without session → 401
   - Borrower calls officer endpoint → 403

---

## File Structure Summary

```
frontend/src/
├── lib/
│   ├── token.ts                          # NEW: JWT generation
│   ├── api-client.ts                     # NEW: Typed API client
│   ├── __test-utils__.ts                 # NEW: Test utilities
│   └── __tests__/
│       ├── setup.ts                      # NEW: Test setup
│       ├── token.test.ts                 # NEW: Token tests
│       └── api-client.test.ts            # NEW: API client tests
└── app/api/proxy/
    ├── borrower/
    │   ├── applications/
    │   │   ├── route.ts                  # NEW: GET/POST borrower apps
    │   │   ├── __tests__/route.test.ts   # NEW: Borrower route tests
    │   │   └── [id]/
    │   │       └── route.ts              # GET borrower app by ID
    │   └── ...
    └── officer/
        ├── applications/
        │   ├── route.ts                  # NEW: GET officer queue
        │   ├── __tests__/route.test.ts   # NEW: Officer route tests
        │   └── [id]/
        │       ├── route.ts              # GET officer app detail
        │       └── decision/
        │           └── route.ts          # POST officer decision
        └── ...

loan-risk-backend/spring-boot-service/src/
├── main/java/com/microfinance/loanrisk/
│   ├── config/
│   │   ├── JwtAuthFilter.java            # NEW: JWT validation filter
│   │   ├── UserContext.java              # NEW: Thread-local user context
│   │   └── SecurityConfig.java           # MODIFY: Register filter
│   └── controller/
│       └── ApplicationController.java    # NEW: Application endpoints
└── test/java/com/microfinance/loanrisk/
    └── config/
        └── JwtAuthFilterTest.java        # NEW: Auth filter tests
```

---

## Start Command

```bash
# From repo root
cd loan-risk-backend/spring-boot-service && mvn test
cd ../../frontend && npm install && npm run test
```

Execute all phases in order. Run tests after each phase. Commit after each phase passes.
