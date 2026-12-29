ALTER TABLE blog_comments ADD COLUMN owner_hash VARCHAR(64), ADD COLUMN revision BIGINT NOT NULL DEFAULT 0;
CREATE INDEX comments_by_post ON blog_comments(post_id, created_at DESC);
