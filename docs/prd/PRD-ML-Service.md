## Problem Statement

The microfinance risk system needs a machine-learning service that can serve risk predictions for two loan tracks (personal and business), compute SHAP explainability values, and return structured results to the Spring Boot backend via RabbitMQ. No ML service exists yet — this is a greenfield FastAPI build with model training, ONNX export, and inference serving.

## Solution

Build a Python ML service that:

1. **Serves two ONNX models** (personal-loan and business-loan tracks) via FastAPI + ONNX Runtime
2. **Receives application features** from RabbitMQ, runs inference, computes SHAP values, and returns structured results
3. **Trains models** using scikit-learn/XGBoost on public datasets, then exports to ONNX for serving
4. **Handles feature engineering** — transforms raw application fields into model-ready features (especially the SBA hybrid mapping for business loans)

## User Stories

### Model Training

1. As a data scientist, I want to train a personal-loan repayment model on the Home Credit Default Risk dataset (~307K applications, 122 features), so that I can predict probability of repayment difficulty.
2. As a data scientist, I want to train a business-loan repayment model on the SBA Loan dataset (~899K records), so that I can predict probability of loan repayment (repayment-risk proxy informed by business viability signals).
3. As a data scientist, I want to handle class imbalance explicitly (Home Credit ~8% default, SBA ~22% charged-off) using class weighting or resampling, so that the model is not biased toward the majority class.
4. As a data scientist, I want to export trained models to ONNX format, so that they can be served by ONNX Runtime in the inference service.
5. As a data scientist, I want to save preprocessing pipelines (feature engineering, encoding, scaling) alongside the model, so that inference receives the same transformations as training.
6. As a data scientist, I want training scripts and notebooks in `ml-service/training/`, so that the training process is reproducible and close to what it serves.

### Inference Serving

7. As the system, I want to consume messages from the `risk.assessment.request` RabbitMQ queue, so that inference is triggered asynchronously.
8. As the system, I want to determine the loan track (personal or business) from the message payload, so that the correct model is selected.
9. As the system, I want to run ONNX Runtime inference on the application features, so that a risk score (probability of repayment difficulty) is produced.
10. As the system, I want to compute SHAP values for each prediction, so that individual feature contributions are available for explainability.
11. As the system, I want to publish the result (risk score, risk tier, SHAP factors) to the `risk.assessment.response` RabbitMQ queue, so that the Spring Boot backend can consume it.
12. As the system, I want to classify the risk score into tiers (e.g., Low, Medium, High, Very High) using configurable thresholds, so that the score is interpretable.
13. As the system, I want to return a structured result with fields: `applicationId`, `track`, `riskScore`, `riskTier`, `shapFactors` (array of `{feature, value, shapValue}`), `modelVersion`, `timestamp`.
14. As the system, I want to handle inference errors gracefully (timeout, invalid features, model not loaded) and return a structured error message to the response queue, so that the backend can retry or flag the application.

### Feature Engineering

15. As the system, I want to map the existing business-loan frontend fields (sector, legal status, worker count, years of experience, premises ownership) to SBA model features via a feature-mapping table, so that the model is usable against real form inputs.
16. As the system, I want to map personal-loan form fields (income, employment status, loan purpose, amount, term) to Home Credit model features, so that personal-loan predictions use the correct inputs.
17. As the system, I want feature-engineering code to be shared between training and inference (or at least use the same transformations), so that training-serving skew is avoided.

### MLOps (Documented, Not Built)

18. As a data scientist, I want a documented design for model versioning and promotion (e.g., staging → production), so that future iterations can be safely deployed. (Not built in v1.)
19. As a data scientist, I want a documented design for model retraining triggers and monitoring, so that model drift can be detected. (Not built in v1.)

## Implementation Decisions

### Modules to Build

- **`ml-service/app/`** — FastAPI inference service.
  - **`main.py`** — FastAPI app with RabbitMQ consumer/producer.
  - **`model_loader.py`** — loads ONNX models and SHAP explainers at startup.
  - **`inference.py`** — runs ONNX inference and computes SHAP values.
  - **`feature_engineering.py`** — transforms raw application fields into model-ready features.
  - **`schemas.py`** — Pydantic models for request/response (RabbitMQ message shapes).
  - **`config.py`** — model paths, RabbitMQ connection, risk-tier thresholds.
- **`ml-service/training/`** — model training code.
  - **`personal_loan/`** — Home Credit dataset prep, feature engineering, model training, ONNX export.
  - **`business_loan/`** — SBA dataset prep, feature engineering, model training, ONNX export.
  - **`notebooks/`** — exploratory analysis and experimentation notebooks.
- **`ml-service/requirements.txt`** or **`pyproject.toml`** — dependencies: fastapi, uvicorn, onnxruntime, shap, scikit-learn, xgboost, pika (RabbitMQ), pydantic, pandas, numpy.

### Model Decisions

- **Personal loan model:** XGBoost classifier trained on Home Credit Default Risk. Target: probability of repayment difficulty. Features: 122 features across application, bureau history, previous applications, credit card balance tables.
- **Business loan model:** XGBoost classifier trained on SBA Loan dataset. Target: probability of loan repayment (Paid-in-Full vs. Charged-Off). Features: NAICS industry code, employee count, new-vs-existing business, franchise status, loan term/amount, LowDoc program participation.
- **Hybrid approach for business loans:** Trained on SBA outcome data, but scored against the fields the frontend collects (sector, legal status, worker count, years of experience, premises ownership) via feature mapping. This mapping needs to be finalized during feature engineering.
- **ONNX export:** Both models exported to ONNX format for serving. Preprocessing pipelines (encoders, scalers) are either embedded in the ONNX graph or applied in Python before inference.
- **SHAP:** Use `shap.TreeExplainer` for tree-based models. Compute SHAP values at inference time for each prediction.

### RabbitMQ Contract

- **Request queue:** `risk.assessment.request`
  - Message shape: `{"applicationId": "uuid", "track": "personal" | "business", "features": {...}, "modelVersion": "v1"}`
  - `features` is a flat dictionary of model-ready features (after feature-engineering transformation).
- **Response queue:** `risk.assessment.response`
  - Message shape: `{"applicationId": "uuid", "track": "personal" | "business", "riskScore": 0.0-1.0, "riskTier": "low" | "medium" | "high" | "very_high", "shapFactors": [{"feature": "...", "value": ..., "shapValue": ...}], "modelVersion": "v1", "timestamp": "ISO8601"}`
  - Error shape: `{"applicationId": "uuid", "error": "...", "timestamp": "ISO8601"}`

### Risk Tier Thresholds

- Configurable in `config.py`. Example defaults:
  - Low: score < 0.3
  - Medium: 0.3 ≤ score < 0.6
  - High: 0.6 ≤ score < 0.8
  - Very High: score ≥ 0.8

### Local Dev

- **Docker Compose** in the parent `loan-risk-backend/` repo runs PostgreSQL, RabbitMQ, Spring Boot, and this ML service together.
- The ML service listens on port 8000 (or configurable).
- Model files are loaded from a local path or S3-compatible bucket (configurable).

## Testing Decisions

- **External behavior only** — test inference outputs and RabbitMQ message handling, not internal implementation.
- **Modules to test:**
  - Inference pipeline: given known features, verify risk score is within expected range and SHAP factors are non-empty.
  - Feature engineering: verify raw application fields are correctly transformed to model features.
  - RabbitMQ integration: verify message consumption and publication (integration test with a test RabbitMQ instance or mock).
  - Error handling: verify graceful handling of invalid features, missing model, and timeout.
- **Prior art:** Python standard testing (pytest, fixtures, Testcontainers for integration tests).

## Out of Scope

- Spring Boot backend — see the Backend PRD.
- Next.js frontend — see the Frontend PRD.
- Model retraining/promotion pipeline — documented design only, not built.
- Model chaining (business success → repayment model) — v2 direction, documented only.
- Real-time model monitoring or drift detection.
- A/B testing or canary deployments of models.

## Further Notes

- This service lives in `ml-service/` within the `loan-risk-backend/` repository, alongside the Spring Boot service. They are tightly coupled (shared RabbitMQ contract, coordinated deploys).
- The feature mapping for the business-loan hybrid approach is an open item — it needs to be finalized during feature engineering and documented as engineering proceeds.
- Training data is from public Kaggle datasets, not real applicant data. This should be stated in any presentation of the project.
- Class imbalance is a deliberate modeling decision — handled via class weighting or resampling, documented in training notebooks.
