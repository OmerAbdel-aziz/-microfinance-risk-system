# PRD — Microfinance Loan Risk Assessment System
**Document Ref:** PRD-MFI-001
**Components:** Spring Boot Backend, Python ML Service, Next.js Frontend (existing, extended)
**Status:** Draft — Portfolio/Demo Scope
**Version:** 1.0

---

## 1. Purpose & Context

This system extends an existing Next.js microfinance loan-application frontend (currently borrower-facing, business/project-loan track only) with a full backend: a Spring Boot API, a Python ML risk-scoring service, and an LLM-based explainability layer. The goal is to demonstrate a realistic, production-shaped credit risk assessment pipeline — from application intake through automated risk recommendation to a human loan officer's final decision.

This is a **portfolio/interview project**, not a production lending system. Public datasets are used as training data; no real applicant financial data is processed. This distinction should be stated explicitly anywhere this project is presented.

---

## 2. Goals

- Predict loan repayment risk across two tracks: **personal/consumer loans** and **business/project loans**.
- Generate a human-readable explanation of each risk recommendation using an LLM, grounded in the model's SHAP feature contributions.
- Ensure the ML system only ever **recommends** — a human loan officer always makes the final decision. No automated approval/denial.
- Extend the existing frontend to support both loan tracks, a risk-based status workflow, and a new loan-officer portal — without discarding the existing field-visit process, which is chained after risk assessment rather than replaced.
- Demonstrate a coherent, defensible MLOps + full-stack architecture: Spring Boot orchestration, a separately-served ML model, async processing via RabbitMQ, and a BFF auth pattern.

### Non-Goals (this phase)
- Real credit bureau/KYC integration (SHAP-based explanation is considered a sufficient "external system" story; a separate mock bureau-pull step was considered and deliberately excluded).
- Model retraining/promotion pipeline UI (documented as intended design, not built).
- Auditor/read-only role, external-system API caller (named as future personas).
- Real file/document upload — stubbed as a placeholder text field.
- Model chaining (business-loan project-success score feeding into a repayment model) — documented as a v2 direction, not built.

---

## 3. Personas

| Persona | Description | Auth |
|---|---|---|
| **Borrower/Applicant** | Submits personal or business loan applications, tracks status, views decision + explanation once available. | Email/password or OAuth (Google, GitHub, etc.) via NextAuth |
| **Loan Officer** | Reviews every application (uniform flow, regardless of risk tier), sees risk score/tier/SHAP factors/LLM explanation, makes the binding decision. | Seeded/admin-created accounts, email/password only (no OAuth) |
| *(Future) Admin* | Would trigger model retraining/promotion. | Not built this phase |
| *(Future) Auditor* | Read-only access to past decisions + explanations. | Not built this phase |
| *(Future) External System* | Core banking/loan-management system calling this as a scoring microservice. | Not built this phase |

---

## 4. Loan Tracks

### 4.1 Personal / Consumer Loan Track
- **Model target:** probability of repayment difficulty.
- **Training data:** Home Credit Default Risk (Kaggle) — ~307K applications, 122 features across application, bureau history, previous applications, and credit card balance tables. Chosen both for feature richness (real multi-table feature engineering) and thematic fit — Home Credit's stated mission of extending credit to applicants with thin or no credit history mirrors the target population of a microfinance product.
- **Frontend:** currently does not exist — to be added as a new form (track selector + personal-loan fields), extending the existing Next.js app.

### 4.2 Business / Project Loan Track
- **Model target:** probability of loan repayment (reframed honestly from "project success" — see caveat below).
- **Training data:** SBA Loan dataset ("Should This Loan Be Approved or Denied?", Kaggle) — ~899K records, features include NAICS industry code, employee count, new-vs-existing business, franchise status, loan term/amount, LowDoc program participation; outcome is Paid-in-Full vs. Charged-Off.
- **Honest framing:** this dataset measures small-business loan repayment, not literal "project success" independent of the loan. The model is presented as a **repayment-risk proxy informed by business viability signals**, not a project-success oracle — this distinction should be stated in any interview/demo narrative.
- **Hybrid approach:** trained on SBA outcome data, but scored against the fields the existing frontend already collects (sector, legal status, worker count, years of experience, premises ownership) via feature mapping/engineering, so the model is usable against real form inputs.
- **Frontend:** already exists (current form) — extended with risk-status display and explanation UI.

### 4.3 Future Direction (v2, documented only)
Chain the business-track's model output as an input feature into a downstream repayment model — a model-stacking pattern — deferred to avoid overengineering the v1 build.

---

## 5. Unified Status Workflow

The ML recommendation step is inserted **before** the existing field-visit process, not as a replacement for it:

```
Draft/Submitted (مبدئي)
   ↓
Automated Risk Assessment (قيد التقييم الآلي) — async, polling state
   ↓
Assessed — Awaiting Officer Decision (تم التقييم)
   [officer sees: risk score, risk tier, SHAP factors, LLM explanation]
   ↓
   Officer Decision (uniform review flow — no risk-tier branching)
   ├─→ Denied (مرفوض) — reason required, terminal
   └─→ Approved (تمت الموافقة)
          ↓
       Pending Field Visit → Visit Completed → Certified/Disbursed
       (existing frontend workflow — unchanged)
```

The model's output is stored as a **recommendation** object (`riskTier`, `score`, `factors`, `explanation`) distinct from `decision`, which only exists once an officer acts. The ML system never sets `decision` directly — this is the enforced human-in-the-loop boundary.

---

## 6. System Architecture

### 6.1 Services

| Service | Responsibility | Stack |
|---|---|---|
| **Next.js Frontend** | Borrower application flow (both tracks), officer portal (`/officer/*`), NextAuth session management | Existing stack (Next.js, NextAuth, Zod), extended |
| **Spring Boot Backend** | Business logic, persistence, orchestration, auth token issuance/validation, officer decision endpoint | Spring Boot, PostgreSQL |
| **Python ML Service** | Model inference (both tracks) | FastAPI + ONNX Runtime, models trained with scikit-learn/XGBoost, exported to ONNX for serving |
| **RabbitMQ** | Async messaging between Spring Boot and the ML service for the risk-assessment step | RabbitMQ |
| **LLM Explainability Call** | Converts SHAP feature contributions into a plain-language explanation | Outbound call from Spring Boot to Claude API (no separate service) |

### 6.2 Async Risk Assessment Flow
1. Application submitted → Spring Boot persists it, status → `Automated Risk Assessment`.
2. Spring Boot publishes a message to RabbitMQ with application features.
3. ML service consumes the message, runs ONNX inference, computes SHAP values, publishes result back to a response queue.
4. Spring Boot consumes the result, calls the LLM explainability step (SHAP values → plain-language explanation), persists the full recommendation, status → `Assessed — Awaiting Officer Decision`.
5. Frontend polls (or the borrower/officer UI polls) `GET /applications/{id}` until status changes.

### 6.3 Auth — BFF Pattern
- Borrowers: NextAuth (Credentials + OAuth providers — Google, GitHub, etc.).
- Loan Officers: NextAuth Credentials provider only, seeded/admin-created accounts, role flag distinguishes officer sessions.
- Next.js server-side route handlers act as a Backend-for-Frontend: they read the session server-side and forward requests to Spring Boot with a Bearer token attached. Spring Boot only ever trusts Bearer tokens from this one caller — it never sees a browser-originated cookie directly.

### 6.4 Data Store
PostgreSQL — applications, recommendations, decisions, users/roles.

---

## 6.5 Repository Structure

**Partial monorepo**: Spring Boot backend and the Python ML service are grouped together in one repository, since they are tightly coupled (shared RabbitMQ message contract, coordinated deploys, joint local dev via `docker-compose`) and evolve in lockstep. The Next.js frontend remains a **separate repository** — the coupling there is a REST API contract (documented via OpenAPI), not shared internals, and the frontend already exists with its own history. This mirrors a bounded-context grouping (group by what must deploy/change together) rather than bundling everything under one root for convenience.

```
loan-risk-backend/                 (new repo)
  spring-boot-service/
    src/main/java/...              (business logic, persistence, orchestration,
                                     auth token validation, officer decision endpoint)
  ml-service/
    app/                           (FastAPI service — ONNX Runtime inference,
                                     SHAP computation)
    training/                      (dataset prep, model training notebooks/scripts,
                                     ONNX export — kept close to what it serves)
  docker-compose.yml               (local dev: PostgreSQL, RabbitMQ, both services)
  openapi.yaml                     (API contract — source of truth for the
                                     frontend, which consumes it as an external client)
  README.md

microfinance-frontend/             (existing repo, unchanged)
  ...                              (Next.js app — borrower flow, officer portal,
                                     NextAuth, BFF proxy routes)
```

---

## 7. API Resource Map (Spring Boot, called via Next.js BFF proxy)

**Borrower-facing**
- `POST /applications` — submit application (track field routes to personal or business schema)
- `GET /applications/{id}` — status, and once ready, the recommendation (score, tier, factors, explanation)
- `GET /applications` — list own applications

**Loan Officer-facing**
- `GET /applications?status=assessed` — queue of applications awaiting decision
- `GET /applications/{id}` — full detail, including raw SHAP factors
- `POST /applications/{id}/decision` — approve/deny, reason required if denying

**Internal (not public API surface)**
- RabbitMQ queues connecting Spring Boot ↔ ML service
- Spring Boot → Claude API call for explanation generation

---

## 8. MVP Scope

**Fully functional:**
- Personal loan track: new frontend form + Home Credit-trained ONNX model + SHAP + LLM explanation
- Business loan track: existing frontend form extended + SBA-hybrid ONNX model + SHAP + LLM explanation
- Officer portal (`/officer/*`): queue, detail view, decision endpoint
- Unified risk-based status workflow, async via RabbitMQ, frontend polling
- BFF auth proxy; borrower email/password + OAuth; officer seeded email/password

**Stubbed / documented only:**
- Model retraining/promotion pipeline — documented MLOps design, not built
- Auditor role, external-system caller — future personas, not built
- Real file/document upload — placeholder text field
- Credit-bureau/KYC mock integration — deliberately excluded
- Model-chaining (business success → repayment) — documented v2 direction

---

## 9. Non-Functional Considerations

- **Explainability as a compliance pattern**, not a cosmetic feature — modeled on real adverse-action-notice practice (score + human-readable justification, both persisted).
- **Human-in-the-loop enforcement** — architecturally, the ML service has no path to write a `decision`; only the officer-decision endpoint can.
- **Class imbalance** — both source datasets are imbalanced (Home Credit ~8% default, SBA ~22% charged-off); this should be handled explicitly in training (class weighting or resampling) and named as a deliberate modeling decision.
- **Portfolio honesty** — all public-facing descriptions of this project should be explicit that it uses public datasets in a simulated environment, not real applicant data.

---

## 10. Open Items / Assumptions Carried Into Build

- Exact SBA-to-frontend feature mapping (hybrid approach) needs to be finalized during feature engineering — not a blocking PRD decision, but should be documented as engineering proceeds.
- Polling interval/mechanism (simple interval polling vs. exponential backoff) — implementation detail, default to simple fixed-interval polling for the demo.
- RabbitMQ queue/exchange topology — implementation detail, standard direct-exchange request/response pattern assumed.

---

*End of document.*
