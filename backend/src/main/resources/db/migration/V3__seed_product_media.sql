-- V3: Seed the real CO-TRONICS product photography supplied for the website.

INSERT INTO media_assets
    (id, filename, original_filename, storage_path, public_url, mime_type, size_bytes, alt_text, is_placeholder)
VALUES
    (29, 'product-hero-assembly.png', 'product-hero-assembly.png', 'seed/products/product-hero-assembly.png', '/api/public/media/seed/products/product-hero-assembly.png', 'image/png', 1618707, 'CO-TRONICS product assembly with yellow, black, and red components', FALSE),
    (30, 'product-wheel.png', 'product-wheel.png', 'seed/products/product-wheel.png', '/api/public/media/seed/products/product-wheel.png', 'image/png', 900903, 'Red 3D printed wheel prototype', FALSE),
    (31, 'product-black-device-side.png', 'product-black-device-side.png', 'seed/products/product-black-device-side.png', '/api/public/media/seed/products/product-black-device-side.png', 'image/png', 863135, 'Black electronics enclosure side view', FALSE),
    (32, 'product-black-device-front.png', 'product-black-device-front.png', 'seed/products/product-black-device-front.png', '/api/public/media/seed/products/product-black-device-front.png', 'image/png', 646348, 'Black electronics enclosure front view', FALSE),
    (33, 'product-red-enclosure.png', 'product-red-enclosure.png', 'seed/products/product-red-enclosure.png', '/api/public/media/seed/products/product-red-enclosure.png', 'image/png', 482771, 'Red cylindrical 3D printed enclosure', FALSE),
    (34, 'product-yellow-enclosure.png', 'product-yellow-enclosure.png', 'seed/products/product-yellow-enclosure.png', '/api/public/media/seed/products/product-yellow-enclosure.png', 'image/png', 1000851, 'Yellow 3D printed electronics enclosure', FALSE),
    (35, 'product-yellow-print.png', 'product-yellow-print.png', 'seed/products/product-yellow-print.png', '/api/public/media/seed/products/product-yellow-print.png', 'image/png', 504953, 'Yellow 3D printed enclosure being prepared', FALSE),
    (36, 'product-red-filter-assembly.png', 'product-red-filter-assembly.png', 'seed/products/product-red-filter-assembly.png', '/api/public/media/seed/products/product-red-filter-assembly.png', 'image/png', 886533, 'Red 3D printed filter assembly with black insert', FALSE),
    (37, 'product-red-bracket.png', 'product-red-bracket.png', 'seed/products/product-red-bracket.png', '/api/public/media/seed/products/product-red-bracket.png', 'image/png', 399427, 'Red 3D printed mounting bracket', FALSE),
    (38, 'product-red-stand.png', 'product-red-stand.png', 'seed/products/product-red-stand.png', '/api/public/media/seed/products/product-red-stand.png', 'image/png', 306425, 'Red 3D printed stand prototype', FALSE),
    (39, 'product-red-bowl-top.png', 'product-red-bowl-top.png', 'seed/products/product-red-bowl-top.png', '/api/public/media/seed/products/product-red-bowl-top.png', 'image/png', 558558, 'Red 3D printed bowl prototype top view', FALSE),
    (40, 'product-red-bowl.png', 'product-red-bowl.png', 'seed/products/product-red-bowl.png', '/api/public/media/seed/products/product-red-bowl.png', 'image/png', 418820, 'Red 3D printed bowl prototype', FALSE)
ON CONFLICT (id) DO NOTHING;

SELECT setval('media_assets_id_seq', GREATEST((SELECT COALESCE(MAX(id), 0) FROM media_assets), 40));

UPDATE hero_slides
SET media_id = 29
WHERE id = 1;

UPDATE page_sections
SET media_id = 31
WHERE page_slug = 'home' AND section_key = 'why_choose';

UPDATE page_sections
SET media_id = 30
WHERE page_slug = 'home' AND section_key = 'why_trust';

UPDATE portfolio_items
SET media_id = 29,
    gallery_json = '["/api/public/media/seed/products/product-hero-assembly.png","/api/public/media/seed/products/product-red-filter-assembly.png","/api/public/media/seed/products/product-red-bracket.png"]'
WHERE id = 4;

UPDATE portfolio_items
SET media_id = 31,
    gallery_json = '["/api/public/media/seed/products/product-black-device-side.png","/api/public/media/seed/products/product-black-device-front.png","/api/public/media/seed/products/product-yellow-enclosure.png"]'
WHERE id = 5;

UPDATE portfolio_items
SET media_id = 30,
    gallery_json = '["/api/public/media/seed/products/product-wheel.png","/api/public/media/seed/products/product-red-stand.png","/api/public/media/seed/products/product-red-bowl.png"]'
WHERE id = 6;
