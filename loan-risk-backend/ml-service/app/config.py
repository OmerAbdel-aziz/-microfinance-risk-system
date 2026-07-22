import os
from pathlib import Path


class Settings:
    PORT: int = int(os.getenv("PORT", "8000"))

    RABBITMQ_HOST: str = os.getenv("RABBITMQ_HOST", "rabbitmq")
    RABBITMQ_PORT: int = int(os.getenv("RABBITMQ_PORT", "5672"))
    RABBITMQ_USER: str = os.getenv("RABBITMQ_USER", "guest")
    RABBITMQ_PASSWORD: str = os.getenv("RABBITMQ_PASSWORD", "guest")

    MODEL_DIR: Path = Path(os.getenv("MODEL_DIR", "/app/models"))

    REQUEST_QUEUE: str = os.getenv("REQUEST_QUEUE", "risk_assessment_requests")
    RESPONSE_QUEUE: str = os.getenv("RESPONSE_QUEUE", "risk_assessment_responses")

    PERSONAL_MODEL_NAME: str = os.getenv("PERSONAL_MODEL_NAME", "personal_loan_risk.onnx")
    BUSINESS_MODEL_NAME: str = os.getenv("BUSINESS_MODEL_NAME", "business_loan_risk.onnx")


settings = Settings()
