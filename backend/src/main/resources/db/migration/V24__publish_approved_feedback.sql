UPDATE testimonials t
SET is_approved = TRUE, updated_at = NOW()
FROM media_assets a, (VALUES
    ('enjoy-mugisha.png', 'Enjoy Mugisha', 'The team listened to my idea, sketched out the options and explained what each one would cost. Seeing a prototype made it much easier to decide what to change.'),
    ('nancy-kyuki.png', 'Nancy Kyuki', 'I appreciated how clearly the team explained each step. They gave me time to try the first version and used my feedback to make the final design easier to use.')
) AS confirmed(photo, customer, wording)
WHERE t.photo_id = a.id AND a.filename = confirmed.photo
  AND t.author_name = confirmed.customer AND t.quote = confirmed.wording
  AND t.deleted_at IS NULL AND a.deleted_at IS NULL AND NOT t.is_approved;
