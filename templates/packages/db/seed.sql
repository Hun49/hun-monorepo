-- Demo data for local development only. Never run against production.
INSERT INTO user (id, name, email, email_verified, created_at, updated_at)
VALUES ('demo-user', 'Demo User', 'demo@example.com', 1, unixepoch() * 1000, unixepoch() * 1000)
ON CONFLICT(id) DO NOTHING;
