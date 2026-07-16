# OZO-29: User Auth — Registration & Login

## Phase 1: Backend — JWT & Auth Foundation

- [ ] **Task 1:** Add Spring Security + JWT dependencies to pom.xml
  - Files: `pom.xml`, `application.properties`
  - Scope: Small

- [ ] **Task 2:** Create SecurityConfig and JwtService
  - Files: `SecurityConfig.java`, `JwtConfig.java`, `JwtService.java`
  - Scope: Medium

- [ ] **Task 3:** Create DTOs and UserService
  - Files: `RegisterRequest.java`, `LoginRequest.java`, `AuthResponse.java`, `UserService.java`
  - Scope: Medium

- [ ] **Task 4:** Create AuthController
  - Files: `AuthController.java`, `GlobalExceptionHandler.java`
  - Scope: Medium

- [ ] **Task 5:** Seed officer accounts via Flyway migration
  - Files: `V5__seed_officer_users.sql`
  - Scope: Small

### Checkpoint: Backend Auth Complete
- [ ] All backend endpoints working
- [ ] `mvn compile` succeeds

---

## Phase 2: Frontend — NextAuth Credentials Provider

- [ ] **Task 6:** Create Credentials provider that calls Spring Boot
  - Files: `credentials-provider.ts`
  - Scope: Small

- [ ] **Task 7:** Update NextAuth config for email/password auth
  - Files: `auth.ts`, `next-auth.d.ts`
  - Scope: Medium

- [ ] **Task 8:** Update NextAuth types for role claim
  - Files: `next-auth.d.ts`
  - Scope: Small

- [ ] **Task 9:** Create registration page for borrowers
  - Files: `register/page.tsx`
  - Scope: Medium

- [ ] **Task 10:** Update login page for email/password
  - Files: `login/page.tsx`
  - Scope: Medium

- [ ] **Task 11:** Clean up unused auth files
  - Files: Delete `sudapass-provider.ts`, `mock-provider.ts`, `sudapass-utils.ts`, `employee.ts`
  - Scope: Small

### Checkpoint: Frontend Auth Complete
- [ ] All frontend auth flows working
- [ ] `npm run build` succeeds

---

## Phase 3: Integration & Polish

- [ ] **Task 12:** Add NEXT_PUBLIC_API_URL env var
  - Files: `.env.example`, `credentials-provider.ts`, `register/page.tsx`
  - Scope: Small

### Checkpoint: Complete
- [ ] All OZO-29 acceptance criteria met
- [ ] End-to-end registration and login working
