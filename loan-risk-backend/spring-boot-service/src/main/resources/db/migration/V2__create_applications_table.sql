CREATE TYPE loan_track AS ENUM ('PERSONAL', 'BUSINESS');
CREATE TYPE application_status AS ENUM (
    'SUBMITTED',
    'UNDER_AUTO_ASSESSMENT',
    'ASSESSED',
    'APPROVED',
    'DENIED',
    'PENDING_FIELD_VISIT',
    'VISIT_COMPLETED',
    'CERTIFIED_DISBURSED'
);

CREATE TABLE applications (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES users(id),
    track loan_track NOT NULL,
    status application_status NOT NULL DEFAULT 'SUBMITTED',
    form_data JSONB,
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_applications_user_id ON applications(user_id);
CREATE INDEX idx_applications_status ON applications(status);
