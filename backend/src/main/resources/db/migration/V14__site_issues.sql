CREATE TABLE site_issues (
    hour timestamptz NOT NULL DEFAULT date_trunc('hour',now()),
    area varchar(140) NOT NULL,
    problem varchar(100) NOT NULL,
    occurrences bigint NOT NULL DEFAULT 1,
    last_seen timestamptz NOT NULL DEFAULT now(),
    PRIMARY KEY(hour,area,problem)
);
