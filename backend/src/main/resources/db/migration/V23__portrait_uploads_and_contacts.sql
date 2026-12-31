ALTER TABLE media_assets ADD COLUMN portrait BOOLEAN NOT NULL DEFAULT FALSE;
UPDATE media_assets SET portrait = TRUE
WHERE id IN (SELECT photo_id FROM team_members UNION SELECT photo_id FROM testimonials)
   OR filename LIKE 'placeholder-team-%' OR filename LIKE 'placeholder-testimonial-%';

UPDATE contact_info SET phone = '0746946232',
    whatsapp_number = CASE WHEN whatsapp_number IS NULL OR whatsapp_number IN ('', '+255 XXX XXX XXX')
        THEN '255746946232' ELSE whatsapp_number END,
    branches_json = replace(branches_json, '+255 XXX XXX XXX', '0746946232'), updated_at = NOW()
WHERE id = 1;

UPDATE social_links SET platform = 'X', icon_class = 'fab fa-x-twitter'
WHERE lower(platform) IN ('x', 'twitter', 'x / twitter') OR icon_class = 'fab fa-twitter';

UPDATE testimonials SET deleted_at = NOW(), is_approved = FALSE
WHERE author_name IN ('[Client Name 1]', '[Client Name 2]', '[Client Name 3]')
  AND quote LIKE '[Testimonial text:%' AND deleted_at IS NULL;

WITH portraits AS (
    INSERT INTO media_assets (filename, original_filename, storage_path, public_url, mime_type, size_bytes, portrait)
    SELECT file, file, 'seed/' || file, '/api/public/media/seed/' || file, 'image/png', bytes, TRUE
    FROM (VALUES ('enjoy-mugisha.png', 1678599), ('nancy-kyuki.png', 1032272)) AS photos(file, bytes)
    RETURNING id, filename
)
INSERT INTO testimonials (author_name, quote, rating, photo_id, is_approved, sort_order)
SELECT name, draft, 0, id, FALSE, position_number
FROM portraits JOIN (VALUES
    ('enjoy-mugisha.png', 'Enjoy Mugisha', 'The team listened to my idea, sketched out the options and explained what each one would cost. Seeing a prototype made it much easier to decide what to change.', 1),
    ('nancy-kyuki.png', 'Nancy Kyuki', 'I appreciated how clearly the team explained each step. They gave me time to try the first version and used my feedback to make the final design easier to use.', 2)
) AS clients(file, name, draft, position_number) ON file = filename
WHERE NOT EXISTS (SELECT 1 FROM testimonials t WHERE lower(t.author_name) = lower(name) AND t.deleted_at IS NULL);
