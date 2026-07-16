# Microfinance Loan Risk Assessment System

> **Portfolio / demo project** — uses public datasets in a simulated environment. No real applicant financial data is processed.

A full-stack credit risk assessment pipeline that predicts loan repayment risk, generates human-readable explanations via LLM, and enforces a human-in-the-loop decision boundary where a loan officer always makes the final call.

---

## Architecture

```
┌─────────────────┐     ┌──────────────────┐     ┌─────────────────┐
│  Next.js Frontend│────▶│ Spring Boot API  │────▶│  Python ML      │
│  (BFF proxy)    │◀────│ (orchestration)  │◀────│  Service        │
└─────────────────┘     └──────┬───────┬───┘     └─────────────────┘
                               │       │
                          ┌────▼───┐ ┌─▼──────────┐
                          │PostgreSQL│ │ RabbitMQ   │
                          └────────┘ └────────────┘
```

| Service | Responsibility | Stack |
|---------|---------------|-------|
| **Frontend** | Borrower application flow, officer portal (`/officer/*`), auth | Next.js 16, React 19, NextAuth, Tailwind CSS, Zod |
| **Backend** | Business logic, persistence, orchestration, auth, officer decisions | Spring Boot 3.3.2, Java 21, PostgreSQL, Flyway |
| **ML Service** | Model inference, SHAP explainability | FastAPI, ONNX Runtime, scikit-learn/XGBoost |
| **Message Broker** | Async communication between backend and ML service | RabbitMQ |

---

## How It Works

```
Application Submitted
  → Backend persists it, status → Automated Risk Assessment
  → Message published to RabbitMQ with application features
  → ML service runs ONNX inference, computes SHAP values
  → Result published back; backend calls LLM for plain-language explanation
  → Status → Assessed — Awaiting Officer Decision
  → Loan officer reviews (score, tier, SHAP factors, explanation)
  → Officer decides: Approve or Deny
```

The ML system **only recommends** — the officer makes the binding decision. This boundary is architecturally enforced: the ML service has no path to write a decision.

---

## Project Structure

```
microfinance-risk-system/
├── docker-compose.yml              # Orchestrates all services
├── .env.example                    # Configurable environment variables
│
├── loan-risk-backend/
│   ├── spring-boot-service/        # Java 21 / Spring Boot 3.3.2
│   │   ├── Dockerfile
│   │   ├── pom.xml
│   │   └── src/
│   │
│   └── ml-service/                 # Python / FastAPI
│       ├── Dockerfile
│       └── app/
│           ├── main.py
│           ├── config.py
│           ├── schemas.py
│           ├── models/
│           └── requirements.txt
│
├── frontend/                       # Next.js 16 / React 19
│   ├── package.json
│   ├── src/
│   └── ...
│
└── docs/
    ├── prd/                        # Product requirements
    └── agents/                     # Agent configuration docs
```

---

## Prerequisites

- [Docker](https://docs.docker.com/get-docker/) & Docker Compose
- [Node.js](https://nodejs.org/) 20+ (for frontend development)
- [Java](https://adoptium.net/) 21+ (for Spring Boot development)
- [Python](https://www.python.org/) 3.12+ (for ML service development)

---

## Getting Started

### 1. Clone the repository

```bash
git clone https://github.com/OmerAbdel-aziz/-microfinance-risk-system.git
cd microfinance-risk-system
```

### 2. Configure environment variables

```bash
cp .env.example .env
```

Edit `.env` to customize ports, credentials, or database name as needed.

### 3. Start all services

```bash
docker compose up
```

This spins up:

| Service | URL |
|---------|-----|
| Spring Boot API | http://localhost:8080/health |
| ML Service | http://localhost:8000/health |
| PostgreSQL | localhost:5432 |
| RabbitMQ Management | http://localhost:15672 (guest/guest) |

### 4. Frontend (development)

```bash
cd frontend
npm install
npm run dev
```

The frontend runs at http://localhost:3000.

---

## Environment Variables

All variables are configurable via `.env` (see `.env.example`):

| Variable | Default | Description |
|----------|---------|-------------|
| `POSTGRES_PORT` | `5432` | PostgreSQL port |
| `POSTGRES_DB` | `microfinance` | Database name |
| `POSTGRES_USER` | `postgres` | Database user |
| `POSTGRES_PASSWORD` | `postgres` | Database password |
| `RABBITMQ_AMQP_PORT` | `5672` | RabbitMQ AMQP port |
| `RABBITMQ_MGMT_PORT` | `15672` | RabbitMQ management UI port |
| `RABBITMQ_USER` | `guest` | RabbitMQ username |
| `RABBITMQ_PASSWORD` | `guest` | RabbitMQ password |
| `SPRING_BOOT_PORT` | `8080` | Spring Boot API port |
| `ML_SERVICE_PORT` | `8000` | ML Service port |

---

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | Next.js 16, React 19, TypeScript, Tailwind CSS, NextAuth, Zod, Zustand |
| Backend | Spring Boot 3.3.2, Java 21, Spring Data JPA, Flyway, Spring Actuator |
| ML Service | FastAPI, ONNX Runtime, scikit-learn, XGBoost, pika (RabbitMQ) |
| Database | PostgreSQL 16 |
| Messaging | RabbitMQ 3.13 |
| Orchestration | Docker Compose |

---

## Loan Tracks

### Personal / Consumer Loans
- **Model target:** Probability of repayment difficulty
- **Training data:** Home Credit Default Risk (Kaggle) — ~307K applications, 122 features

### Business / Project Loans
- **Model target:** Probability of loan repayment
- **Training data:** SBA Loan dataset (Kaggle) — ~899K records
- Framed as a **repayment-risk proxy informed by business viability signals**

---

## API Endpoints

**Borrower-facing** (proxied through Next.js BFF)

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/applications` | Submit a loan application |
| GET | `/applications/{id}` | Get application status + recommendation |
| GET | `/applications` | List own applications |

**Loan Officer-facing**

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/applications?status=assessed` | Queue of applications awaiting decision |
| GET | `/applications/{id}` | Full detail including SHAP factors |
| POST | `/applications/{id}/decision` | Approve or deny (reason required if denying) |

---

## Development

### Building individually

**Spring Boot:**
```bash
cd loan-risk-backend/spring-boot-service
mvn clean package
```

**ML Service:**
```bash
cd loan-risk-backend/ml-service
pip install -r app/requirements.txt
uvicorn app.main:app --reload --port 8000
```

**Frontend:**
```bash
cd frontend
npm install
npm run dev
```

### Linting & Type Checking

```bash
# Frontend
cd frontend
npm run lint
```

---

## License

This is a portfolio/demo project. Not licensed for production use.
