UPDATE testimonials
SET quote = 'They built a great website for me. I appreciated how they walked me through my options and explained what each one would cost before we got started.',
    updated_at = NOW()
WHERE author_name = 'Enjoy Mugisha' AND deleted_at IS NULL
  AND quote = 'CO-TRONICS built Enjoy’s website. She appreciated how the team explained the options and costs before getting started.';

UPDATE testimonials
SET quote = 'I really appreciated the deals they offered me on the different electronics I needed.',
    updated_at = NOW()
WHERE author_name = 'Nancy Kyuki' AND deleted_at IS NULL
  AND quote = 'Nancy appreciated the deals CO-TRONICS offered her on a range of electronics.';
