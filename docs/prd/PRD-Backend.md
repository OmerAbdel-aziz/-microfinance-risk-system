## Problem Statement

The microfinance risk system needs a backend service to orchestrate the full loan-assessment pipeline: persisting applications, triggering async ML risk assessment via RabbitMQ, receiving and storing ML results, calling an LLM for explainability, and exposing endpoints for borrower and loan-officer interactions. No backend exists yet — this is a greenfield Spring Boot build.

## Solution

Build a Spring Boot backend service that:

1. **Persists** applications, recommendations, decisions, and users in PostgreSQL
2. **Exposes REST endpoints** for borrowers (submit application, view status/recommendation, list applications) and officers (view queue, view detail, make decision)
3. **Orchestrates async risk assessment** by publishing messages to RabbitMQ and consuming results
4. **Calls Claude API** to convert SHAP feature contributions into plain-language explanations
5. **Validates BFF auth tokens** from the Next.js frontend — Spring Boot only trusts Bearer tokens from the BFF caller
6. **Enforces human-in-the-loop** — the ML system never writes a `decision`; only the officer-decision endpoint can

## User Stories

### Application Lifecycle

1. As a system, I want to accept a new application (personal or business track) via `POST /applications`, persist it with status "Submitted," and return the application ID, so that the borrower can track it.
2. As a system, I want to automatically transition an application's status to "Automated Risk Assessment" upon submission, so that the async ML pipeline can begin.
3. As a system, I want to publish a message to RabbitMQ containing the application features (formatted for the relevant model track), so that the ML service can run inference.
4. As a system, I want to consume the ML service's response (risk score, risk tier, SHAP feature contributions) from a RabbitMQ response queue, so that the recommendation is available.
5. As a system, I want to call the Claude API with the SHAP values to generate a plain-language explanation of the risk recommendation, so that borrowers and officers can understand it.
6. As a system, I want to persist the full recommendation (score, tier, factors, explanation) and transition the application status to "Assessed — Awaiting Officer Decision," so that it enters the officer queue.
7. As a system, I want to reject duplicate applications for the same borrower on the same track within a configurable time window, so that the pipeline is not flooded.

### Borrower-Facing Endpoints

8. As a borrower, I want to submit a personal-loan application via `POST /applications` with fields: income, employment status, loan purpose, amount, term, so that my application enters the pipeline.
9. As a borrower, I want to submit a business-loan application via `POST /applications` with fields: sector, legal status, worker count, years of experience, premises ownership, loan amount, loan purpose, so that my application enters the pipeline.
10. As a borrower, I want to retrieve my application status and, once ready, the recommendation (score, tier, factors, explanation) via `GET /applications/{id}`, so that I can see the outcome.
11. As a borrower, I want to list all of my applications via `GET /applications`, so that I can track multiple requests.
12. As a borrower, I want my requests to be scoped to my own applications only — I cannot see other borrowers' data.

### Officer-Facing Endpoints

13. As a loan officer, I want to see a queue of applications with status "Assessed" via `GET /applications?status=assessed`, so that I know what needs my review.
14. As a loan officer, I want to see the full detail of an application including raw SHAP factors via `GET /applications/{id}`, so that I can make an informed decision.
15. As a loan officer, I want to approve an application via `POST /applications/{id}/decision` with `{"decision": "approved"}`, so that it proceeds to field visit.
16. As a loan officer, I want to deny an application via `POST /applications/{id}/decision` with `{"decision": "denied", "reason": "..."}`, where reason is required, so that the borrower receives a clear explanation.
17. As a loan officer, I want the decision to be irrevocable once submitted, so that there is an audit trail.
18. As a loan officer, I want only applications in "Assessed" status to be eligible for decision, so that the workflow is enforced.

### Auth & Security

19. As a system, I want to validate Bearer tokens issued by the Next.js BFF, so that only the trusted frontend caller can access the API.
20. As a system, I want to extract user ID and role from the Bearer token, so that borrower requests are scoped to their own data and officer requests are authorized for officer endpoints.
21. As a system, I want to reject any request without a valid Bearer token with 401 Unauthorized, so that the API is not exposed publicly.
22. As a system, I want seeded/admin-created officer accounts (no self-registration), so that officer access is controlled.

### Data Model

23. As a system, I want a `users` table with id, email, password hash, role (borrower/officer), and created_at, so that users are persisted.
24. As a system, I want an `applications` table with id, user_id, track (personal/business), status, form data (JSONB or structured columns), created_at, updated_at, so that applications are persisted.
25. As a system, I want a `recommendations` table with id, application_id, risk_score, risk_tier, shap_factors (JSONB), explanation_text, model_version, created_at, so that ML outputs are persisted.
26. As a system, I want a `decisions` table with id, application_id, officer_id, decision (approved/denied), reason (nullable), created_at, so that officer decisions are persisted.
27. As a system, I want status transitions to be validated against the workflow state machine — e.g., you cannot deny an application that is not in "Assessed" status.

## Implementation Decisions

### Modules to Build

- **`spring-boot-service/`** — the main Spring Boot application.
- **Domain layer** — `Application`, `Recommendation`, `Decision`, `User` entities with JPA/Hibernate mappings.
- **Repository layer** — Spring Data JPA repositories for each entity.
- **Service layer** — `ApplicationService` (CRUD + status transitions), `RiskAssessmentService` (RabbitMQ publish/consume), `ExplanationService` (Claude API call), `DecisionService` (officer decision with validation).
- **Controller layer** — `ApplicationsController` (borrower + officer endpoints), `AuthController` (token validation, though this may be a filter/interceptor).
- **Auth layer** — Bearer token validation filter that extracts user ID and role from the token. Spring Boot trusts only tokens from the BFF caller.
- **RabbitMQ integration** — publisher (sends application features to ML service) and consumer (receives risk results). Uses Spring AMQP.
- **LLM integration** — outbound HTTP call to Claude API with SHAP values, returns plain-language explanation.

### API Contract

- OpenAPI spec (`openapi.yaml`) is the source of truth for the frontend.
- Endpoints are versioned under `/api/v1/` (or root-level if simpler for the demo).
- Request/response bodies use JSON.
- Error responses follow a consistent shape: `{"error": "...", "message": "..."}`.

### Data Model Decisions

- **PostgreSQL** as the sole data store.
- **Status field** on `applications` is an enum: `SUBMITTED`, `UNDER_AUTO_ASSESSMENT`, `ASSESSED`, `APPROVED`, `DENIED`, `PENDING_FIELD_VISIT`, `VISIT_COMPLETED`, `CERTIFIED_DISBURSED`.
- **SHAP factors** stored as JSONB — an array of `{feature, value, shap_value}` objects.
- **Recommendation** is a separate entity from Application, linked by `application_id`. This keeps the ML output distinct from the application record.
- **Decision** is a separate entity, linked by `application_id` and `officer_id`. Only one decision per application.

### Async Flow

- **RabbitMQ direct exchange** — standard request/response pattern. Spring Boot publishes to `risk.assessment.request` queue, ML service consumes, publishes result to `risk.assessment.response` queue.
- **Spring Boot consumes** the response queue, calls Claude API for explanation, persists recommendation, updates application status.

### Auth Flow

- BFF sends a Bearer token (JWT or opaque token signed by the BFF) in the `Authorization` header.
- Spring Boot validates the token via a servlet filter or Spring Security filter chain.
- The token contains `userId` and `role` claims.
- Borrower endpoints check `role == 'borrower'` and scope queries to `userId`.
- Officer endpoints check `role == 'officer'`.

### Class Imbalance Handling

- Both training datasets are imbalanced (Home Credit ~8% default, SBA ~22% charged-off).
- This is handled in the ML service training phase (class weighting or resampling), documented as a deliberate modeling decision.
- The backend is agnostic to this — it receives scores and passes them through.

## Testing Decisions

- **External behavior only** — test API responses and status transitions, not internal implementation.
- **Modules to test:**
  - Application submission — verify correct status transition and RabbitMQ message published.
  - Recommendation ingestion — verify status transitions to "Assessed" and recommendation persisted.
  - Officer decision — verify approve/deny, reason requirement, and status transition.
  - Auth — verify Bearer token validation, role-based access, and 401 for missing/invalid tokens.
  - Status machine — verify invalid transitions are rejected.
- **Prior art:** Spring Boot standard testing (JUnit 5, MockMvc for controller tests, `@SpringBootTest` for integration tests, Testcontainers for PostgreSQL and RabbitMQ).

## Out of Scope

- Python ML service — see the ML Service PRD (referenced, tightly coupled).
- Next.js frontend — see the Frontend PRD.
- OAuth / OAuth provider configuration — email/password only.
- Model retraining/promotion pipeline.
- Auditor or external-system roles.
- Real file/document upload.
- Credit-bureau/KYC integration.

## Further Notes

- This backend and the Python ML service are in the same repository (`loan-risk-backend/`) because they are tightly coupled (shared RabbitMQ message contract, coordinated deploys, joint local dev via `docker-compose`).
- The frontend is in a separate repository. The coupling is the OpenAPI spec.
- The ML service PRD should be read alongside this one — the RabbitMQ message contract and feature formats are defined there.
- Database migrations should use Flyway or Liquibase (standard Spring Boot practice).
