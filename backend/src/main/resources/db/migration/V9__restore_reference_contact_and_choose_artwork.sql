-- V9: Restore the exact reference artwork requested for the public home sections.

INSERT INTO media_assets
    (id, filename, original_filename, storage_path, public_url, mime_type, size_bytes, alt_text, is_placeholder)
VALUES
    (45, 'techvio-contact.jpg', 'Techvio contact artwork', 'remote/techvio-contact.jpg', 'https://cutesolution.com/html/techvio/assets/img/contact.jpg', 'image/jpeg', 0, 'Techvio reference contact artwork', FALSE)
ON CONFLICT (id) DO UPDATE SET
    public_url = EXCLUDED.public_url,
    original_filename = EXCLUDED.original_filename,
    alt_text = EXCLUDED.alt_text,
    is_placeholder = FALSE;

SELECT setval('media_assets_id_seq', GREATEST((SELECT COALESCE(MAX(id), 0) FROM media_assets), 45));

UPDATE media_assets
SET is_placeholder = FALSE,
    alt_text = 'Techvio reference artwork for Why Choose Us'
WHERE id = 41;

UPDATE media_assets
SET is_placeholder = FALSE,
    alt_text = 'Techvio reference artwork for Target Customers'
WHERE id = 42;

UPDATE page_sections
SET media_id = 41
WHERE page_slug = 'home' AND section_key = 'why_choose';

UPDATE page_sections
SET media_id = 42
WHERE page_slug = 'home' AND section_key = 'why_trust';

UPDATE page_sections
SET media_id = 45
WHERE page_slug = 'home' AND section_key = 'contact';
