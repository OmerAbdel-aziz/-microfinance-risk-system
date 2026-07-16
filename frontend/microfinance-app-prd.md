# PRD: Employee Microfinance Application Portal

**Status:** Draft v1
**Language:** Arabic-first (RTL)
**Document type:** Product Requirements Document

---

## 1. Purpose & Context

This document defines the requirements for a customer-facing web application that allows employees of a partner company to learn about the company's microfinance offering and submit microfinance loan applications online.

The platform serves two audiences:
- **Prospective/anonymous visitors** who want general information about the company and its loan process, without needing an account.
- **Verified employees** who can authenticate, confirm eligibility automatically, and submit and track a microfinance application.

Loan eligibility is restricted to employees of a specific partner organization. Identity is verified via a national ID provider, and employment status is cross-checked against a custom employee data system. Actual application processing and status progression is owned by an external microfinance management system, which is not yet complete and will be mocked for this build.

The application is **Arabic-first**, with RTL layout as a first-class requirement, not a retrofit.

---

## 2. Goals & Non-Goals

### Goals
- Provide a trustworthy, transparent self-service experience for employees to learn about and apply for microfinance loans.
- Automate identity and employment eligibility verification with no manual verification step visible to the user.
- Enforce a "one active application at a time" business rule.
- Provide clear, timestamped status tracking so applicants always know where their application stands and when it changed.
- Ship a fully functional MVP, including a realistic mock of the microfinance management system that mirrors the real system's future API contract.

### Non-Goals (out of scope for this build)
- Any internal/staff-facing operations tooling (loan officer dashboards, underwriter review queues, admin case management UI). Review and approval decisions happen entirely outside this application, in the (currently mocked) microfinance management system.
- Support for linked parties on an application (guarantors, co-signers, group/village lending). This is strictly one borrower per application.
- A live/production microfinance management system integration (mocked for this phase; real integration is a future milestone).

---

## 3. Personas

### 3.1 Anonymous / Prospective Visitor
- Not logged in.
- Browses the landing page, application process explanation, and contact information.
- Goal is primarily informational — learning about the company and whether/how to apply — not guaranteed to convert into an application.

### 3.2 Applicant / Employee-Borrower
- Authenticates via OAuth2 (custom provider).
- Automatically verified post-login: national ID data is cross-checked against the employee data system to confirm active employment.
- If eligible and without an existing active application, can submit a new microfinance application.
- Can view the full history of their past and current applications, and drill into a timestamped status timeline for any of them.

**Access model:** Strictly one applicant per application. No guarantors, co-signers, or group members.

---

## 4. Mock Integrations

| System | Status | Role |
|---|---|---|
| National ID Provider | **Real integration** | Returns basic verified identity information for the logged-in user. |
| Employee Data System | **Real integration** | Confirms whether the identified individual is an active employee, determining eligibility. |
| Microfinance Management System | **Mocked** | Not yet complete on the business side. Mock exposes the same API contract the real system will use later (e.g. `POST /applications`, `GET /applications/:id`, `GET /applications/:id/status-history`), so swapping in the real system later requires no changes to the frontend integration layer. |

### Mock design details
- The mock behaves as a stand-in backend, not just fake in-memory data in the frontend — it should be callable the same way the real system will eventually be called.
- Status changes are **not automated or time-based**. Since real status changes will come from staff acting in the external system, the mock instead provides a **manual override mechanism** (a protected, non-public surface) that lets the demo operator flip an application's status on demand.
- Each manual status change must append a new timestamped entry to that application's status history, since the product surfaces a full status timeline to the applicant.

---

## 5. Eligibility & Verification Flow

1. User logs in via OAuth2 (custom provider).
2. Immediately after login, the app automatically retrieves basic identity info from the National ID provider.
3. That identity is cross-checked against the Employee Data System.
4. Outcomes:
   - **Eligible, no active application** → user proceeds to the Application Form.
   - **Eligible, has an active application** → user is redirected to that application's detail page (a new application cannot be started).
   - **Not eligible** (not found in employee records) → user is shown a clear, respectful "Not Eligible" state.

There is no separate "Verify your identity" screen — this entire check happens silently at login.

---

## 6. Sitemap

### Public / Unauthenticated Zone
- Landing page (company information, value proposition)
- Application Process page (explains steps and data/documents needed)
- Contact Us page
- Login page (OAuth2, custom provider)

### Authenticated Zone
- Application Form *(reachable only if eligible AND no existing active application)*
- "Not Eligible" state
- "You already have an active application" redirect state → links to Application Detail
- My Applications (list/history of all past and current applications)
- Application Detail (single application, including status timeline)

**Note:** An internal/staff zone (loan officer or underwriter tooling) is explicitly out of scope for this application, per the goals/non-goals section.

---

## 7. MVP Scope Table

| Area | Status |
|---|---|
| Landing / Process / Contact pages | Fully functional |
| OAuth2 login | Fully functional |
| National ID verification | Fully functional (real integration) |
| Employee eligibility check | Fully functional (real integration) |
| Application submission | Fully functional |
| One-active-application rule enforcement | Fully functional |
| My Applications (history list) | Fully functional |
| Application Detail with status timeline | Fully functional |
| Microfinance management system | Fully functional **mock** (real system to be integrated later) |
| Internal/staff operations tooling | Out of scope |

---

## 8. Core Flows

### 8.1 Application Submission Flow
1. **Entry** — User selects "Apply" from the landing or process page.
   - If not logged in → redirected to login.
   - If logged in → automatic eligibility check runs.
2. **Eligibility gate**
   - Pass, no active application → continue to Application Form.
   - Pass, active application exists → redirect to that Application Detail page.
   - Fail → "Not Eligible" state.
3. **Application Form** — User fills out loan details (exact fields to be defined in a follow-up content pass: e.g. amount requested, purpose, term length).
4. **Inline validation** — Required fields and invalid values are flagged clearly as the user completes the form.
5. **Review & Confirm screen** — Before final submission, the user sees a full summary of what they're about to submit. This is a deliberate trust-building step for a financial product.
6. **Submission** — On confirmation, the application is created with status `Submitted` and sent to the microfinance management system (mock, matching the real API contract).
7. **Confirmation screen** — User sees a clear confirmation with a reference number and a link to track status under "My Applications."
8. **End state** — User lands on the new Application Detail page, showing status `Submitted`.

### 8.2 Status Tracking Flow
- **My Applications** — Lists all applications the user has ever submitted, each showing current status and key summary info (amount, date submitted, reference number).
- **Application Detail** — Shows full application info plus a **timestamped status timeline** (not just a static current-status label), reflecting each status change and when it occurred. This assumes the microfinance management system (and its mock) exposes timestamped status history — noted as a dependency to validate.

---

## 9. Status Vocabulary

> **Note:** This vocabulary is a working placeholder and should be validated against actual business/underwriting process before final implementation.

**Submitted → Under Review → Approved → Disbursed → Repaying → Closed**

With a possible branch:

**Under Review → Rejected**

All status labels shown to the applicant should be plain-language and consistent across every screen (list view, detail view, timeline) — no synonyms for the same underlying state.

---

## 10. Non-Functional Requirements

- **Security & Auditability:** All identity and eligibility checks, and all application status changes, should be logged with timestamps for audit purposes, even though review/approval logic lives outside this app.
- **Regulatory/Compliance:** Handling of national ID data and employment data should follow applicable data protection practices for personal and financial information; the employer should not have visibility into loan-specific details through this system.
- **Language & Localization:** The application is **Arabic-first**. All UI copy, especially the Application Process explanation and any consent/legal text, should be written natively in Arabic rather than translated from English.
- **RTL Support:** Full right-to-left layout support is required across all pages and components, including form layouts, the status timeline (which should read in the correct RTL direction), and date formatting. Implementation approach is left open — RTL support is a hard requirement, not a specific library mandate.
- **Trust & Transparency (design principle):** Money amounts and dates must always be stated explicitly, never implied. Status must be worded identically across all screens. The status timeline directly supports this principle by making history visible, not just current state.
- **Offline/Low-bandwidth support:** Flagged as relevant given the target market; specific technical approach to be defined during implementation planning.

---

## 11. Technical Architecture

- **Framework:** Next.js
- **Styling / UI Library:** Tailwind CSS + shadcn/ui
- **Folder / Architecture Pattern:** Feature-based
- **State Management / Data Fetching:** Zustand
- **Fonts:** Tajawal (Arabic-script support)
- **RTL Implementation:** Required across the application; specific implementation strategy (e.g. logical CSS properties, `dir="rtl"` at root, RTL-aware Tailwind plugin) to be decided during implementation, not prescribed here.

### Design Tokens / Theme

The application uses a custom green-toned design token set (light and dark mode), defined via CSS variables and Tailwind's `@theme inline` layer:

- **Primary color:** deep green (`oklch(0.4541 0.1136 154.3804)`), used for primary actions and key brand moments.
- **Secondary / Accent color:** brighter green (`oklch(0.6830 0.1752 147.4064)`), used for secondary emphasis and accents.
- **Destructive color:** red tone (`oklch(0.6368 0.2078 25.3313)`), reserved for errors, rejections, and destructive actions.
- **Background/Foreground/Card/Muted/Border/Input/Ring:** neutral, low-saturation tones tuned for a calm, trustworthy financial-product feel, with a full dark mode variant.
- **Radius:** `0.5rem` base, used consistently across components (`sm`/`md`/`lg`/`xl` derived from it).
- **Shadows:** Soft, low-opacity shadows (`shadow-2xs` through `shadow-2xl`), slightly stronger in dark mode.
- **Typography:** `--font-sans` should be set to Tajawal for Arabic-script support (overriding the Inter default in the current token file) across both light and dark themes; monospace and serif tokens remain as configured for any non-primary use cases.

The full token definitions (light and dark) should be carried over as-is into the project's global stylesheet, with the font-sans variable updated to reference Tajawal.

---

## 12. Open Items / Follow-ups

- Exact Application Form fields (loan amount, purpose, term, etc.) to be defined in a follow-up content/requirements pass.
- Wording for the "Not Eligible" state — whether to explain the specific reason (e.g., "not found in employee records") or keep it generic for privacy/security reasons.
- Status vocabulary to be validated against the actual microfinance business process before final implementation.
- Confirm with the (future) real microfinance management system whether timestamped status history will actually be exposed via its API, since the status timeline design depends on this.
- RTL implementation strategy to be decided during technical implementation planning.
