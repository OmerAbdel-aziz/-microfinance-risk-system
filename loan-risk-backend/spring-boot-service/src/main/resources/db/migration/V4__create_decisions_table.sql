CREATE TYPE decision_type AS ENUM ('APPROVED', 'DENIED');

CREATE TABLE decisions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    application_id UUID NOT NULL REFERENCES applications(id),
    officer_id UUID NOT NULL REFERENCES users(id),
    decision decision_type NOT NULL,
    reason TEXT,
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_decisions_application_id ON decisions(application_id);
CREATE INDEX idx_decisions_officer_id ON decisions(officer_id);
