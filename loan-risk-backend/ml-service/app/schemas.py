from enum import Enum
from pydantic import BaseModel


class LoanTrack(str, Enum):
    PERSONAL = "PERSONAL"
    BUSINESS = "BUSINESS"


class RiskTier(str, Enum):
    LOW = "LOW"
    MEDIUM = "MEDIUM"
    HIGH = "HIGH"
    VERY_HIGH = "VERY_HIGH"


class RiskAssessmentRequest(BaseModel):
    application_id: str
    track: LoanTrack
    features: dict


class ShapFactor(BaseModel):
    feature: str
    value: float
    contribution: float


class RiskAssessmentResponse(BaseModel):
    application_id: str
    risk_score: float
    risk_tier: RiskTier
    shap_factors: list[ShapFactor]
    model_version: str
