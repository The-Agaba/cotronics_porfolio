INSERT INTO page_sections (page_slug, section_key, title, description, is_visible)
VALUES ('pricing', 'package_note', 'Package pricing', 'All listed prices are negotiable.', TRUE)
ON CONFLICT (page_slug, section_key) DO NOTHING;
