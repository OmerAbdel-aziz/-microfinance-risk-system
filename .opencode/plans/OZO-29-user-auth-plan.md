# Implementation Plan: User Auth — Registration & Login (OZO-29)

## Overview

Implement email/password authentication for borrowers and officers. The backend (Spring Boot) handles user CRUD, bcrypt password hashing, and JWT token issuance. The frontend (Next.js) uses NextAuth with a Credentials provider that calls the Spring Boot backend. Officers are seeded via SQL; borrowers self-register. Session tokens include a `role` claim (BORROWER or OFFICER).

## Architecture Decisions

1. **Replace Sudapass/Mock with Credentials-only**: Remove existing Sudapass OIDC and Mock providers. Use NextAuth Credentials provider that calls Spring Boot `/api/v1/auth/login`.
2. **Password hashing in Spring Boot only**: Frontend sends plaintext over HTTPS; Spring Boot hashes with bcrypt on registration and verifies on login.
3. **Stateless JWT tokens**: Spring Boot issues JWTs with `sub`, `email`, `role` claims. Frontend stores the JWT as `access_token` in the NextAuth session and forwards it as a Bearer token to protected Spring Boot endpoints.
4. **Officer seeding via Flyway**: Add a `V5__seed_officer_users.sql` migration to create default officer accounts. No self-registration for officers.

## Dependency Graph

```
Backend JWT Dependencies
    │
    ├── Backend DTOs (RegisterRequest, LoginRequest, AuthResponse)
    │       │
    │       ├── Backend Services (UserService, JwtService)
    │       │       │
    │       │       ├── Backend Controllers (AuthController)
    │       │       │       │
    │       │       │       └── Frontend Credentials Provider
    │       │       │               │
    │       │       │               ├── Frontend NextAuth Config
    │       │       │               │       │
    │       │       │               │       ├── Frontend Types (role in session)
    │       │       │               │       │
    │       │       │               │       └── Frontend Login Page
    │       │       │               │
    │       │       │               └── Frontend Registration Page
    │       │       │
    │       │       └── Flyway Seed Migration (V5)
    │       │
    │       └── Backend Password Validation
    │
    └── Backend JWT Filter (for future protected endpoints)
```

## Task List

### Phase 1: Backend — JWT & Auth Foundation

#### Task 1: Add Spring Security + JWT dependencies to pom.xml

**Description:** Add `spring-boot-starter-security`, `jjwt-api`, `jjwt-impl`, `jjwt-jackson` dependencies. Configure application.properties for JWT.

**Acceptance criteria:**
- [ ] `pom.xml` includes `spring-boot-starter-security`, `jjwt` (0.12.x), `jjwt-jackson`
- [ ] `application.properties` includes JWT secret, expiration config
- [ ] Application compiles after changes

**Verification:**
- [ ] `mvn compile` succeeds
- [ ] `/health` endpoint still returns 200 without auth

**Dependencies:** None

**Files likely touched:**
- `loan-risk-backend/spring-boot-service/pom.xml`
- `loan-risk-backend/spring-boot-service/src/main/resources/application.properties`

**Estimated scope:** Small (2 files)

---

#### Task 2: Create SecurityConfig and JwtService

**Description:** Create `SecurityConfig` to configure stateless sessions, permit public auth endpoints, disable CSRF. Create `JwtService` for token generation/validation with `sub`, `email`, `role` claims.

**Acceptance criteria:**
- [ ] `SecurityConfig` permits `/api/v1/auth/**` and `/api/v1/users` without auth
- [ ] All other endpoints require authentication
- [ ] CSRF disabled, sessions are stateless
- [ ] `JwtService.generateToken(user)` creates JWT with `sub`, `email`, `role` claims
- [ ] `JwtService.validateToken(token)` returns true for valid tokens
- [ ] `JwtService.extractUserId(token)` returns UUID

**Verification:**
- [ ] Unit test: generate token, extract claims, validate
- [ ] `/health` returns 200, `/api/v1/auth/login` returns 405 (not 401)

**Dependencies:** Task 1

**Files likely touched:**
- `loan-risk-backend/spring-boot-service/src/main/java/com/microfinance/loanrisk/config/SecurityConfig.java`
- `loan-risk-backend/spring-boot-service/src/main/java/com/microfinance/loanrisk/config/JwtConfig.java`
- `loan-risk-backend/spring-boot-service/src/main/java/com/microfinance/loanrisk/service/JwtService.java`

**Estimated scope:** Medium (3 files)

---

#### Task 3: Create DTOs and UserService

**Description:** Create request/response DTOs and `UserService` with registration (with password hashing) and login (with credential validation) logic.

**Acceptance criteria:**
- [ ] `RegisterRequest` validates: email (valid format), password (min 8 chars, 1 uppercase, 1 lowercase, 1 digit)
- [ ] `UserService.register(request)` creates user with bcrypt-hashed password, returns `AuthResponse` with JWT
- [ ] `UserService.login(request)` validates credentials, returns `AuthResponse` with JWT
- [ ] Duplicate email returns 409 Conflict
- [ ] Invalid credentials return 401 with "Invalid email or password"

**Verification:**
- [ ] Unit test: register new user, verify password is hashed
- [ ] Unit test: login with correct credentials returns token
- [ ] Unit test: login with wrong password returns 401

**Dependencies:** Task 2

**Files likely touched:**
- `loan-risk-backend/spring-boot-service/src/main/java/com/microfinance/loanrisk/dto/RegisterRequest.java`
- `loan-risk-backend/spring-boot-service/src/main/java/com/microfinance/loanrisk/dto/LoginRequest.java`
- `loan-risk-backend/spring-boot-service/src/main/java/com/microfinance/loanrisk/dto/AuthResponse.java`
- `loan-risk-backend/spring-boot-service/src/main/java/com/microfinance/loanrisk/service/UserService.java`

**Estimated scope:** Medium (4 files)

---

#### Task 4: Create AuthController

**Description:** Create REST controller with `POST /api/v1/users` (registration) and `POST /api/v1/auth/login` (authentication) endpoints.

**Acceptance criteria:**
- [ ] `POST /api/v1/users` creates borrower, returns 201 + `AuthResponse`
- [ ] `POST /api/v1/users` validates input, returns 400 on invalid data
- [ ] `POST /api/v1/users` returns 409 on duplicate email
- [ ] `POST /api/v1/auth/login` authenticates, returns 200 + `AuthResponse`
- [ ] `POST /api/v1/auth/login` returns 401 on invalid credentials
- [ ] Password requirements enforced (min 8, 1 upper, 1 lower, 1 digit)

**Verification:**
- [ ] curl test: register a new user → 201 with token
- [ ] curl test: login with registered user → 200 with token
- [ ] curl test: register duplicate email → 409
- [ ] curl test: login with wrong password → 401

**Dependencies:** Task 3

**Files likely touched:**
- `loan-risk-backend/spring-boot-service/src/main/java/com/microfinance/loanrisk/controller/AuthController.java`
- `loan-risk-backend/spring-boot-service/src/main/java/com/microfinance/loanrisk/exception/GlobalExceptionHandler.java`

**Estimated scope:** Medium (2 files)

---

#### Task 5: Seed officer accounts via Flyway migration

**Description:** Create `V5__seed_officer_users.sql` migration to insert default officer accounts with bcrypt-hashed passwords.

**Acceptance criteria:**
- [ ] Migration inserts at least 2 officer accounts (e.g., `officer1@microfinance.com`, `officer2@microfinance.com`)
- [ ] Passwords are bcrypt-hashed (hash generated offline, hardcoded in SQL)
- [ ] Role is set to `OFFICER`
- [ ] Migration is idempotent (INSERT ... ON CONFLICT DO NOTHING)

**Verification:**
- [ ] Officers can login via `/api/v1/auth/login`

**Dependencies:** Task 4

**Files likely touched:**
- `loan-risk-backend/spring-boot-service/src/main/resources/db/migration/V5__seed_officer_users.sql`

**Estimated scope:** Small (1 file)

---

### Checkpoint: Backend Auth Complete

- [ ] `POST /api/v1/users` creates borrowers with hashed password
- [ ] `POST /api/v1/auth/login` validates and returns JWT
- [ ] Officer accounts seeded in database
- [ ] All endpoints return proper HTTP status codes
- [ ] Password validation enforced

---

### Phase 2: Frontend — NextAuth Credentials Provider

#### Task 6: Create Credentials provider that calls Spring Boot

**Description:** Create a Credentials provider that authenticates against `POST /api/v1/auth/login` on Spring Boot.

**Acceptance criteria:**
- [ ] New `credentials-provider.ts` in `src/lib/auth/`
- [ ] Provider calls `POST /api/v1/auth/login` with email + password
- [ ] On success, returns user object with `id`, `email`, `name`, `role`, `access_token`
- [ ] On failure, returns null (invalid credentials)
- [ ] Provider is named `"credentials"`

**Verification:**
- [ ] Login with valid credentials → session created
- [ ] Login with invalid credentials → error shown

**Dependencies:** Task 4

**Files likely touched:**
- `frontend/src/lib/auth/credentials-provider.ts`

**Estimated scope:** Small (1 file)

---

#### Task 7: Update NextAuth config for email/password auth

**Description:** Rewrite `src/auth.ts` to use the new Credentials provider, store `role` in JWT, and remove Sudapass/Mock logic.

**Acceptance criteria:**
- [ ] `providers` array contains only the Credentials provider
- [ ] JWT callback stores: `sub`, `email`, `name`, `role`, `access_token`
- [ ] Session callback maps `role` to `session.user.role`
- [ ] `signIn` callback does NOT check employee eligibility
- [ ] Token refresh logic removed
- [ ] `signOut` event cleared

**Verification:**
- [ ] `npm run build` succeeds
- [ ] Login flow works end-to-end with Spring Boot

**Dependencies:** Task 6

**Files likely touched:**
- `frontend/src/auth.ts`
- `frontend/src/types/next-auth.d.ts`

**Estimated scope:** Medium (2 files)

---

#### Task 8: Update NextAuth types for role claim

**Description:** Update `next-auth.d.ts` to add `role` to Session and JWT, remove Sudapass-specific fields.

**Acceptance criteria:**
- [ ] `Session.user` includes `role?: "BORROWER" | "OFFICER"`
- [ ] `JWT` includes `role?: "BORROWER" | "OFFICER"`
- [ ] Removed fields: `nationality_no`, `birthDate`, `gender`, `phone`, `photo`, `refresh_token`, `expires_at`, `refresh_retry_count`

**Verification:**
- [ ] TypeScript compiles without errors
- [ ] `session.user.role` is accessible in components

**Dependencies:** Task 7

**Files likely touched:**
- `frontend/src/types/next-auth.d.ts`

**Estimated scope:** Small (1 file)

---

#### Task 9: Create registration page for borrowers

**Description:** Create `/register` page with email + password fields, validation, and backend API call.

**Acceptance criteria:**
- [ ] Page at `src/app/(public)/register/page.tsx`
- [ ] Form with email, password, confirm password fields
- [ ] Client-side validation: email format, password min 8 chars, 1 upper, 1 lower, 1 digit
- [ ] Passwords must match
- [ ] Submit calls `POST /api/v1/users` on Spring Boot
- [ ] On success, auto-login via NextAuth `signIn("credentials", ...)`
- [ ] On error, show appropriate message (duplicate email, weak password)
- [ ] Link to login page for existing users

**Verification:**
- [ ] `npm run build` succeeds
- [ ] Register new borrower → redirected to `/apply`
- [ ] Register with existing email → error shown

**Dependencies:** Task 7, Task 8

**Files likely touched:**
- `frontend/src/app/(public)/register/page.tsx`

**Estimated scope:** Medium (1 file)

---

#### Task 10: Update login page for email/password

**Description:** Rewrite `/login` page to use email + password form instead of Sudapass/Mock buttons.

**Acceptance criteria:**
- [ ] Form with email and password fields
- [ ] Submit calls `signIn("credentials", { email, password })`
- [ ] On success, redirect to `/apply` (or original callback URL)
- [ ] On error, show "Invalid email or password" message
- [ ] Link to registration page for new users
- [ ] Remove Sudapass button and Mock login section

**Verification:**
- [ ] `npm run build` succeeds
- [ ] Login with valid credentials → redirected to `/apply`
- [ ] Login with invalid credentials → error shown

**Dependencies:** Task 7, Task 8

**Files likely touched:**
- `frontend/src/app/(public)/login/page.tsx`

**Estimated scope:** Medium (1 file)

---

#### Task 11: Clean up unused auth files

**Description:** Remove Sudapass provider, Mock provider, Sudapass utils, and employee service files.

**Acceptance criteria:**
- [ ] Delete `src/lib/auth/sudapass-provider.ts`
- [ ] Delete `src/lib/auth/mock-provider.ts`
- [ ] Delete `src/lib/auth/sudapass-utils.ts`
- [ ] Delete `src/lib/services/employee.ts`
- [ ] No references to deleted files remain
- [ ] `npm run build` succeeds

**Verification:**
- [ ] `grep -r "sudapass" frontend/src/` returns no results
- [ ] `grep -r "mock-login" frontend/src/` returns no results
- [ ] `npm run build` succeeds

**Dependencies:** Task 7, Task 9, Task 10

**Files likely touched:**
- `frontend/src/lib/auth/sudapass-provider.ts` (delete)
- `frontend/src/lib/auth/mock-provider.ts` (delete)
- `frontend/src/lib/auth/sudapass-utils.ts` (delete)
- `frontend/src/lib/services/employee.ts` (delete)

**Estimated scope:** Small (4 deletions)

---

### Checkpoint: Frontend Auth Complete

- [ ] Registration page works for borrowers
- [ ] Login page works with email/password
- [ ] Session includes `role` claim
- [ ] Sudapass/Mock references removed
- [ ] `npm run build` succeeds

---

### Phase 3: Integration & Polish

#### Task 12: Add NEXT_PUBLIC_API_URL env var

**Description:** Configure frontend to know the Spring Boot backend URL via environment variable.

**Acceptance criteria:**
- [ ] `NEXT_PUBLIC_API_URL=http://localhost:8080` in `.env.example`
- [ ] Credentials provider uses this URL for API calls
- [ ] Registration page uses this URL for API calls

**Verification:**
- [ ] Frontend can reach Spring Boot backend

**Dependencies:** Task 6

**Files likely touched:**
- `.env.example`
- `frontend/src/lib/auth/credentials-provider.ts`
- `frontend/src/app/(public)/register/page.tsx`

**Estimated scope:** Small (3 files)

---

### Checkpoint: Complete

- [ ] All acceptance criteria from OZO-29 met
- [ ] Backend: `POST /api/v1/users` creates users with bcrypt password
- [ ] Backend: `POST /api/v1/auth/login` validates and returns JWT
- [ ] Backend: Officer accounts seeded via Flyway
- [ ] Frontend: Registration page with validation
- [ ] Frontend: Login page with email/password
- [ ] Frontend: Session includes `role` claim (BORROWER/OFFICER)
- [ ] Frontend: Invalid credentials return 401 with clear error
- [ ] Frontend: Password requirements enforced (min 8, 1 upper, 1 lower, 1 digit)
- [ ] `npm run build` succeeds
- [ ] `mvn compile` succeeds

## Risks and Mitigations

| Risk | Impact | Mitigation |
|------|--------|------------|
| NextAuth v5 beta breaking changes | Medium | Pin to beta.31, test thoroughly |
| Spring Security auto-config conflicts | Medium | Explicitly disable CSRF, configure permitAll for auth endpoints |
| JWT secret management | Low | Use env var with secure default for dev |
| Password hash generation for seed data | Low | Use bcrypt CLI tool or Java to pre-generate hashes |

## Open Questions

- Should we add a `name` field to the registration form? (Current User entity only has email/password/role)
- What JWT expiration time? (Suggestion: 24 hours)
