-- V6: Use the supplied globe artwork for the hero and reference artwork for contact.

INSERT INTO media_assets
    (id, filename, original_filename, storage_path, public_url, mime_type, size_bytes, alt_text, is_placeholder)
VALUES
    (43, 'hero-globe.png', 'hero-globe.png', 'seed/hero-globe.png', '/api/public/media/seed/hero-globe.png', 'image/png', 244760, 'Hands holding a glowing digital globe', FALSE)
ON CONFLICT (id) DO UPDATE SET
    filename = EXCLUDED.filename,
    original_filename = EXCLUDED.original_filename,
    storage_path = EXCLUDED.storage_path,
    public_url = EXCLUDED.public_url,
    mime_type = EXCLUDED.mime_type,
    size_bytes = EXCLUDED.size_bytes,
    alt_text = EXCLUDED.alt_text,
    is_placeholder = FALSE;

SELECT setval('media_assets_id_seq', GREATEST((SELECT COALESCE(MAX(id), 0) FROM media_assets), 43));

UPDATE hero_slides
SET media_id = 43
WHERE id = 1;

UPDATE page_sections
SET media_id = 42
WHERE page_slug = 'home' AND section_key = 'contact';
