UPDATE testimonials t
SET rating = 5, updated_at = NOW()
FROM media_assets a
WHERE a.id = t.photo_id
  AND (t.author_name, a.filename) IN (
    ('Enjoy Mugisha', 'enjoy-mugisha.png'),
    ('Nancy Kyuki', 'nancy-kyuki.png')
  )
  AND t.rating = 0 AND t.deleted_at IS NULL AND t.is_approved;
