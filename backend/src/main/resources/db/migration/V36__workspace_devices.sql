CREATE TABLE workspace_devices (
    user_id bigint NOT NULL REFERENCES admin_users(id) ON DELETE CASCADE,
    token_hash char(64) NOT NULL,
    first_seen timestamptz NOT NULL DEFAULT CURRENT_TIMESTAMP,
    browser varchar(32) NOT NULL,
    acknowledged boolean NOT NULL DEFAULT FALSE,
    PRIMARY KEY (user_id, token_hash)
);
CREATE INDEX workspace_devices_seen ON workspace_devices(first_seen);
