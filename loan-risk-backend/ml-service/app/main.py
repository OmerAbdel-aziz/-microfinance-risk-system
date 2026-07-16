import json
import logging
from pathlib import Path

import onnxruntime as ort
import pika
from config import settings
from fastapi import FastAPI
from schemas import RiskAssessmentRequest, RiskAssessmentResponse

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

app = FastAPI(title="ML Risk Service")

models: dict[str, ort.InferenceSession] = {}


def load_models() -> None:
    settings.MODEL_DIR.mkdir(parents=True, exist_ok=True)

    for name in [settings.PERSONAL_MODEL_NAME, settings.BUSINESS_MODEL_NAME]:
        path = settings.MODEL_DIR / name
        if path.exists():
            session = ort.InferenceSession(str(path))
            models[name] = session
            logger.info("Loaded model: %s", name)
        else:
            logger.warning("Model not found at %s, skipping", path)


def get_rabbitmq_connection() -> pika.BlockingConnection:
    credentials = pika.PlainCredentials(
        settings.RABBITMQ_USER, settings.RABBITMQ_PASSWORD
    )
    params = pika.ConnectionParameters(
        host=settings.RABBITMQ_HOST,
        port=settings.RABBITMQ_PORT,
        credentials=credentials,
    )
    return pika.BlockingConnection(params)


@app.on_event("startup")
def startup() -> None:
    load_models()

    try:
        conn = get_rabbitmq_connection()
        channel = conn.channel()
        channel.queue_declare(queue=settings.REQUEST_QUEUE, durable=True)
        channel.queue_declare(queue=settings.RESPONSE_QUEUE, durable=True)
        conn.close()
        logger.info("RabbitMQ connection verified")
    except Exception as e:
        logger.warning("RabbitMQ not available at startup: %s", e)


@app.get("/health")
def health() -> dict:
    return {
        "status": "UP",
        "service": "ml-service",
        "models_loaded": list(models.keys()),
    }
