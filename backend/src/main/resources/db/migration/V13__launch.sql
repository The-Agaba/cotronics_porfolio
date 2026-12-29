CREATE TABLE launch (
    id smallint PRIMARY KEY CHECK (id = 1),
    campaign uuid NOT NULL,
    revision bigint NOT NULL DEFAULT 0,
    heading varchar(120) NOT NULL,
    description varchar(400) NOT NULL,
    arrives_at timestamptz NOT NULL
);
INSERT INTO launch (id, campaign, heading, description, arrives_at)
VALUES (1, gen_random_uuid(), 'Our New Platform', '', '2027-06-10T00:00:00Z');

CREATE TABLE launch_alert (
    campaign uuid NOT NULL,
    email varchar(160) NOT NULL,
    heading varchar(120) NOT NULL,
    due_at timestamptz NOT NULL,
    retry_at timestamptz NOT NULL DEFAULT now(),
    attempts integer NOT NULL DEFAULT 0,
    PRIMARY KEY (campaign, email)
);
CREATE INDEX launch_due ON launch_alert(due_at, retry_at);
