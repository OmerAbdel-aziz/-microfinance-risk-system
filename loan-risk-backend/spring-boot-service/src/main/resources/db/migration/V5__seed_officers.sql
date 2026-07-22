ALTER TABLE users ADD COLUMN better_auth_id VARCHAR(255);
CREATE UNIQUE INDEX idx_users_better_auth_id ON users(better_auth_id) WHERE better_auth_id IS NOT NULL;

INSERT INTO users (email, password_hash, role) VALUES
('officer1@microfin.com', '$2b$10$DoKccsglxvFVWSm6gwavXes48x5fxFzm1sWZDsdDBvIlq2eWp7nXG', 'OFFICER'),
('officer2@microfin.com', '$2b$10$DoKccsglxvFVWSm6gwavXes48x5fxFzm1sWZDsdDBvIlq2eWp7nXG', 'OFFICER'),
('officer3@microfin.com', '$2b$10$DoKccsglxvFVWSm6gwavXes48x5fxFzm1sWZDsdDBvIlq2eWp7nXG', 'OFFICER');
