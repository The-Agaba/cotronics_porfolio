ALTER TABLE admin_users
    ADD COLUMN password_reset_token_hash VARCHAR(128),
    ADD COLUMN password_reset_expires_at TIMESTAMPTZ,
    ADD COLUMN password_reset_requested_at TIMESTAMPTZ;
