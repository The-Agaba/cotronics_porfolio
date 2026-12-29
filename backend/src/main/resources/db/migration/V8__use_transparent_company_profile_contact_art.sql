-- V8: Use the transparent 3D printer artwork extracted from the supplied company profile in Contact.

INSERT INTO media_assets
    (id, filename, original_filename, storage_path, public_url, mime_type, size_bytes, alt_text, is_placeholder)
VALUES
    (44, 'pdf_p02_img1.png', 'pdf_p02_img1.png', 'seed/pdf_p02_img1.png', '/api/public/media/seed/pdf_p02_img1.png', 'image/png', 59490, 'CO-TRONICS 3D printer used for local manufacturing', FALSE)
ON CONFLICT (id) DO UPDATE SET
    filename = EXCLUDED.filename,
    original_filename = EXCLUDED.original_filename,
    storage_path = EXCLUDED.storage_path,
    public_url = EXCLUDED.public_url,
    mime_type = EXCLUDED.mime_type,
    size_bytes = EXCLUDED.size_bytes,
    alt_text = EXCLUDED.alt_text,
    is_placeholder = FALSE;

SELECT setval('media_assets_id_seq', GREATEST((SELECT COALESCE(MAX(id), 0) FROM media_assets), 44));

UPDATE page_sections
SET media_id = 44
WHERE page_slug = 'home' AND section_key = 'contact';
