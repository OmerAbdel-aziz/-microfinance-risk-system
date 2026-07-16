## Problem Statement

The existing Next.js microfinance loan-application frontend is borrower-facing only and supports the business/project-loan track. It has no personal-loan form, no loan-officer portal, no risk-assessment display, and no backend integration. The system needs to be extended to support both loan tracks, a risk-based status workflow, and a new officer portal — while preserving the existing field-visit process.

## Solution

Extend the existing Next.js app with:

1. A **personal-loan application form** (new track selector + personal-loan fields)
2. A **loan-officer portal** at `/officer/*` with queue, detail view, and decision endpoint
3. **Risk-display UI** showing score, tier, SHAP feature contributions, and LLM explanation on application detail pages
4. **BFF (Backend-for-Frontend) proxy routes** that forward requests to the Spring Boot backend with Bearer tokens
5. **NextAuth with email/password only** (no OAuth) for both borrowers and officers, with role-based session flags
6. **Status polling** on application detail pages to reflect async risk-assessment progress

## User Stories

### Borrower Flow

1. As a borrower, I want to select between a personal loan and a business loan when starting an application, so that I fill out the correct form for my needs.
2. As a borrower, I want to fill out a personal-loan application form with fields relevant to consumer credit (income, employment status, loan purpose, amount, term), so that I can apply for a personal loan.
3. As a borrower, I want to fill out a business-loan application form with fields relevant to business/project loans (sector, legal status, worker count, years of experience, premises ownership, loan amount, loan purpose), so that I can apply for a business loan.
4. As a borrower, I want to submit my application and receive a confirmation with an application ID, so that I can track its progress.
5. As a borrower, I want to see the current status of my application (Draft, Submitted, Automated Risk Assessment, Assessed — Awaiting Officer Decision, Approved, Denied, Pending Field Visit, Visit Completed, Certified/Disbursed), so that I know where it is in the pipeline.
6. As a borrower, I want to see my risk score, risk tier, and a plain-language explanation of the risk assessment once it is ready, so that I understand the basis for the officer's decision.
7. As a borrower, I want to see the specific factors (SHAP feature contributions) that influenced my risk assessment, so that I have transparency into the decision.
8. As a borrower, I want to see the officer's decision and reason (if denied) once it has been made, so that I know the outcome.
9. As a borrower, I want to list all of my applications, so that I can track multiple loan requests.
10. As a borrower, I want to register with email and password, so that I can securely access my applications.
11. As a borrower, I want to log in with my email and password, so that I can access my dashboard.
12. As a borrower, I want my session to be managed securely via NextAuth, so that I am authenticated on every request.

### Officer Flow

13. As a loan officer, I want to see a queue of applications with status "Assessed — Awaiting Officer Decision," so that I know which applications need my review.
14. As a loan officer, I want to see the full detail of an application including borrower info, risk score, risk tier, SHAP factors, and LLM explanation, so that I can make an informed decision.
15. As a loan officer, I want to approve an application, so that it proceeds to the field-visit stage.
16. As a loan officer, I want to deny an application with a required reason, so that the borrower receives a clear explanation.
17. As a loan officer, I want my decision to be final and recorded, so that there is an audit trail.
18. As a loan officer, I want to log in with email and password (no OAuth), so that I have a separate authentication path from borrowers.
19. As a loan officer, I want my session to include a role flag so that the BFF proxy routes me to the correct backend endpoints.

### System / Integration

20. As a frontend developer, I want BFF proxy routes that read the NextAuth session server-side and forward requests to Spring Boot with a Bearer token, so that the backend never sees browser cookies directly.
21. As a frontend developer, I want the API contract to be defined by an OpenAPI spec from the backend, so that I can generate types and validate requests.
22. As a frontend developer, I want to poll `GET /applications/{id}` at a fixed interval until the status changes from "Automated Risk Assessment" to "Assessed," so that the UI reflects real-time progress.
23. As a frontend developer, I want Zod schemas for all request/response types, so that runtime validation matches the API contract.
24. As a frontend developer, I want the existing field-visit workflow (Pending Field Visit → Visit Completed → Certified/Disbursed) to remain unchanged after the risk-assessment step is inserted before it.

## Implementation Decisions

### Modules to Build/Modify

- **`/app/(borrower)`** — borrower-facing routes: application forms (personal + business track selector), application detail (with risk display and status polling), application list.
- **`/app/(officer)`** — officer portal routes: queue (`/officer`), application detail (`/officer/applications/[id]`), decision action.
- **`/app/api/auth/[...nextauth]`** — NextAuth configuration with Credentials provider only (email/password). No OAuth providers.
- **`/app/api/proxy/**`** — BFF proxy routes that forward to Spring Boot. Each route reads the NextAuth session, extracts the user ID and role, attaches a Bearer token, and forwards to the corresponding Spring Boot endpoint.
- **`/lib/api-client.ts`** — typed API client that calls the BFF proxy routes. Uses Zod for response validation.
- **`/lib/schemas/`** — Zod schemas for application submission (personal + business), decision, and all API responses.
- **`/components/risk-display/`** — risk score, tier badge, SHAP factor list, LLM explanation card.
- **`/components/status-workflow/`** — status stepper/badge showing the unified workflow.
- **`/hooks/use-polling.ts`** — custom hook for fixed-interval polling of application status.

### Auth Decisions

- **NextAuth Credentials provider only** — no Google/GitHub OAuth. Both borrowers and officers authenticate with email/password.
- **Role flag in session** — `role: 'borrower' | 'officer'` stored in the NextAuth session token. The BFF proxy reads this to determine which backend endpoints to call and what Bearer token to attach.
- **BFF pattern** — Next.js server-side route handlers read the session, then call Spring Boot with a Bearer token. Spring Boot only trusts tokens from this one caller.

### API Contract

- The frontend consumes the Spring Boot OpenAPI spec (`openapi.yaml` in the backend repo) as the source of truth.
- All request/response types are derived from the OpenAPI spec and validated with Zod at runtime.

### Status Polling

- Simple fixed-interval polling (e.g. every 3 seconds) on application detail pages when status is "Automated Risk Assessment."
- Stops polling when status transitions to "Assessed — Awaiting Officer Decision" or any terminal state.

### Existing Workflow Preservation

- The existing field-visit process (Pending Field Visit → Visit Completed → Certified/Disbursed) is unchanged. The risk-assessment step is inserted before it in the status workflow.

## Testing Decisions

- **External behavior only** — test what the user sees and does, not internal implementation details.
- **Modules to test:**
  - Application form submission (personal + business tracks) — verify correct API call and status transition.
  - Officer queue filtering — verify only "Assessed" applications appear.
  - Officer decision flow — verify approve/deny calls and reason requirement.
  - Status polling — verify polling starts/stops at correct states.
  - BFF proxy auth — verify Bearer token is attached and role-based routing works.
- **Prior art:** Next.js standard testing patterns (Jest + React Testing Library for components, integration tests for API routes).

## Out of Scope

- OAuth provider setup (Google, GitHub) — email/password only for this phase.
- Model retraining/promotion pipeline UI.
- Auditor or external-system roles.
- Real file/document upload — stubbed as placeholder text field.
- Credit-bureau/KYC integration.
- The Spring Boot backend, ML service, or RabbitMQ — those are in their own PRDs.

## Further Notes

- The frontend repo is separate from the backend repo. The coupling is a REST API contract (OpenAPI), not shared internals.
- The frontend already has existing borrower-facing business-loan forms. This PRD extends, not replaces.
- Arabic status labels should be displayed alongside English labels in the UI for the portfolio narrative.
