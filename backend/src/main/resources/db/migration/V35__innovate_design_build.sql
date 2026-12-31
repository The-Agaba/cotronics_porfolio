UPDATE hero_slides
SET eyebrow = 'INNOVATE. DESIGN. BUILD', updated_at = NOW()
WHERE variant = 'HOME_1' AND upper(trim(eyebrow)) = 'DESIGN • DEVELOP • MANUFACTURE • INTEGRATE';
