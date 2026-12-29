-- V7: Use only supplied CO-TRONICS and company-profile artwork in home sections.

UPDATE page_sections
SET media_id = 5
WHERE page_slug = 'home' AND section_key = 'why_choose';

UPDATE page_sections
SET media_id = 9
WHERE page_slug = 'home' AND section_key = 'why_trust';

UPDATE page_sections
SET media_id = 29
WHERE page_slug = 'home' AND section_key = 'contact';

UPDATE media_assets
SET is_placeholder = TRUE,
    alt_text = 'Legacy reference artwork, no longer used by the public home sections'
WHERE id IN (41, 42);
