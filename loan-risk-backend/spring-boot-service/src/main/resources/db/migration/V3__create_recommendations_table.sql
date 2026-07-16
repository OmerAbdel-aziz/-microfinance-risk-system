CREATE TYPE risk_tier AS ENUM ('LOW', 'MEDIUM', 'HIGH', 'VERY_HIGH');

CREATE TABLE recommendations (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    application_id UUID NOT NULL REFERENCES applications(id),
    risk_score FLOAT NOT NULL,
    risk_tier risk_tier NOT NULL,
    shap_factors JSONB,
    explanation_text TEXT,
    model_version VARCHAR(255),
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_recommendations_application_id ON recommendations(application_id);
