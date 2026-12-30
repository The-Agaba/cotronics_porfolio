ALTER TABLE newsletter_subscribers ADD COLUMN opt_out_key uuid NOT NULL DEFAULT gen_random_uuid() UNIQUE;
ALTER TABLE newsletter_subscribers ADD COLUMN joined_at timestamptz;
UPDATE newsletter_subscribers SET joined_at=created_at;
ALTER TABLE newsletter_subscribers ALTER COLUMN joined_at SET NOT NULL, ALTER COLUMN joined_at SET DEFAULT now();

CREATE TABLE newsletter (
    id bigserial PRIMARY KEY,
    event_key text UNIQUE NOT NULL,
    kind text NOT NULL CHECK (kind IN ('BLOG','LAUNCH','MANUAL')),
    subject text NOT NULL,
    body text NOT NULL,
    post_id bigint REFERENCES blog_posts(id),
    created_at timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE newsletter_delivery (
    newsletter_id bigint REFERENCES newsletter(id) ON DELETE CASCADE,
    subscriber_id bigint REFERENCES newsletter_subscribers(id) ON DELETE CASCADE,
    retry_at timestamptz NOT NULL DEFAULT now(),
    attempts integer NOT NULL DEFAULT 0,
    sent_at timestamptz,
    skipped boolean NOT NULL DEFAULT false,
    PRIMARY KEY (newsletter_id, subscriber_id)
);
CREATE INDEX newsletter_ready ON newsletter_delivery(retry_at) WHERE sent_at IS NULL AND NOT skipped;

-- Never announce historical articles or launches when the scheduler first starts.
INSERT INTO newsletter(event_key,kind,subject,body,post_id,created_at)
SELECT 'post:'||id,'BLOG',title,excerpt,id,COALESCE(published_at,created_at)
FROM blog_posts WHERE status='PUBLISHED' OR published_at IS NOT NULL;
INSERT INTO newsletter(event_key,kind,subject,body,created_at)
SELECT 'launch:'||campaign,'LAUNCH',heading,description,arrives_at
FROM launch WHERE arrives_at<=now();
