-- Replace only the retired template URLs. Keep editor selections and custom images.
UPDATE media_assets AS m
SET filename = x.asset,
    storage_path = 'seed/artwork/' || x.asset,
    public_url = '/api/public/media/seed/artwork/' || x.asset,
    mime_type = 'image/webp',
    size_bytes = x.bytes
FROM (VALUES
    ('choose-1.png', 'choose-1.webp', 43094),
    ('choose-2.png', 'choose-2.webp', 24876),
    ('contact.jpg', 'contact.webp', 29810)
) AS x(old_name, asset, bytes)
WHERE m.public_url = 'https://cutesolution.com/html/techvio/assets/img/' || x.old_name;
