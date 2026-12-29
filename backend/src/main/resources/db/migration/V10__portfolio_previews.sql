ALTER TABLE portfolio_items
    ADD COLUMN project_type VARCHAR(12) NOT NULL DEFAULT 'PRODUCT',
    ADD COLUMN preview_image_url TEXT;

UPDATE portfolio_items SET project_type = 'WEBSITE', live_url = trim(live_url)
WHERE trim(live_url) ~* '^https?://[^/[:space:]]+';

UPDATE portfolio_items SET live_url = NULL
WHERE project_type = 'PRODUCT' AND (trim(live_url) IN ('', '#'));

ALTER TABLE portfolio_items ADD CONSTRAINT portfolio_type_check
    CHECK (project_type IN ('WEBSITE', 'PRODUCT'));
