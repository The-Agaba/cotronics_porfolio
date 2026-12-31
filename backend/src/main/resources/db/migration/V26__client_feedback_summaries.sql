UPDATE testimonials t
SET quote = feedback.summary, updated_at = NOW()
FROM media_assets a, (VALUES
    ('enjoy-mugisha.png', 'Enjoy Mugisha', 'CO-TRONICS built Enjoy’s website. She appreciated how the team explained the options and costs before getting started.'),
    ('nancy-kyuki.png', 'Nancy Kyuki', 'Nancy appreciated the deals CO-TRONICS offered her on a range of electronics.')
) AS feedback(photo, customer, summary)
WHERE t.photo_id = a.id AND a.filename = feedback.photo
  AND t.author_name = feedback.customer AND t.deleted_at IS NULL;
