-- Retire only the original placeholder entries.
DELETE FROM partners
WHERE name IN ('[Client Name 1]', '[Client Name 2]', '[Client Name 3]',
               '[Client Name 4]', '[Client Name 5]', '[Client Name 6]')
  AND website_url = '#' AND logo_id BETWEEN 22 AND 27;

UPDATE media_assets SET deleted_at = NOW()
WHERE filename LIKE 'placeholder-client-%.svg' AND is_placeholder
  AND NOT EXISTS (SELECT 1 FROM partners WHERE logo_id = media_assets.id);

WITH brands(name, file, bytes, w, h, link, position) AS (VALUES
    ('CPAY', 'cpay-logo.png', 5059, 215, 87, 'https://tappay-self.vercel.app/login', 1),
    ('Dom Gadgets', 'dom-gadgets-logo.png', 5314, 262, 57, 'https://domgadgets.co.tz/', 2),
    ('FikaGo', 'fikago-logo.png', 119226, 755, 323, 'https://www.instagram.com/fikago.tz/', 3)
), logos AS (
    INSERT INTO media_assets (filename, original_filename, storage_path, public_url, mime_type,
                              size_bytes, width, height, alt_text)
    SELECT file, file, 'seed/partners/' || file, '/api/public/media/seed/partners/' || file,
           'image/png', bytes, w, h, name
    FROM brands
    RETURNING id, filename
)
INSERT INTO partners (name, website_url, logo_id, sort_order, is_visible)
SELECT b.name, b.link, l.id, b.position, TRUE
FROM brands b JOIN logos l ON l.filename = b.file
WHERE NOT EXISTS (SELECT 1 FROM partners p WHERE lower(p.name) = lower(b.name));
