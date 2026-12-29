-- Keep the two reference visuals catalogued in the media library while preserving their source URLs.
INSERT INTO media_assets
    (id, filename, original_filename, storage_path, public_url, mime_type, size_bytes, alt_text, is_placeholder)
VALUES
    (41, 'techvio-choose-1.png', 'Techvio Why Choose Us artwork', 'remote/techvio-choose-1.png', 'https://cutesolution.com/html/techvio/assets/img/choose-1.png', 'image/png', 0, 'Technology team artwork for Why Choose Us', FALSE),
    (42, 'techvio-choose-2.png', 'Techvio target customers artwork', 'remote/techvio-choose-2.png', 'https://cutesolution.com/html/techvio/assets/img/choose-2.png', 'image/png', 0, 'Technology artwork for target customers', FALSE)
ON CONFLICT (id) DO UPDATE SET
    public_url = EXCLUDED.public_url,
    original_filename = EXCLUDED.original_filename,
    alt_text = EXCLUDED.alt_text;

SELECT setval('media_assets_id_seq', GREATEST((SELECT COALESCE(MAX(id), 0) FROM media_assets), 42));

UPDATE page_sections
SET media_id = 41
WHERE page_slug = 'home' AND section_key = 'why_choose';

UPDATE page_sections
SET media_id = 42
WHERE page_slug = 'home' AND section_key = 'why_trust';
