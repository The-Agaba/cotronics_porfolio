-- V2: Seed CO-TRONICS TECHNOLOGY core data from CO-company profile1.pdf & DOC-20261221-WA0000.pdf

-- 1. Media Assets (extracted PDF images + logos + placeholders)
INSERT INTO media_assets (id, filename, original_filename, storage_path, public_url, mime_type, size_bytes, alt_text, is_placeholder) VALUES
(1, 'logo-light.png', 'logo-light.png', 'seed/logo-light.png', '/api/public/media/seed/logo-light.png', 'image/png', 15000, 'CO-TRONICS TECHNOLOGY Light Logo', FALSE),
(2, 'logo-dark.png', 'logo-dark.png', 'seed/logo-dark.png', '/api/public/media/seed/logo-dark.png', 'image/png', 15000, 'CO-TRONICS TECHNOLOGY Dark Logo', FALSE),
(3, 'favicon.png', 'favicon.png', 'seed/favicon.png', '/api/public/media/seed/favicon.png', 'image/png', 8000, 'CO-TRONICS Favicon', FALSE),
(4, 'pdf_p01_img1.png', 'pdf_p01_img1.png', 'seed/pdf_p01_img1.png', '/api/public/media/seed/pdf_p01_img1.png', 'image/png', 120000, 'CO-TRONICS 3D Printing & Hardware Innovation', FALSE),
(5, 'pdf_p04_img1.png', 'pdf_p04_img1.png', 'seed/pdf_p04_img1.png', '/api/public/media/seed/pdf_p04_img1.png', 'image/png', 95000, 'Embedded Circuit Board Innovation', FALSE),
(6, 'pdf_p06_img1.png', 'pdf_p06_img1.png', 'seed/pdf_p06_img1.png', '/api/public/media/seed/pdf_p06_img1.png', 'image/png', 110000, 'CO-TRONICS Engineering & Objectives', FALSE),
(7, 'pdf_p08_img1.png', 'pdf_p08_img1.png', 'seed/pdf_p08_img1.png', '/api/public/media/seed/pdf_p08_img1.png', 'image/png', 210000, '3D Design and FDM/Resin Manufacturing', FALSE),
(8, 'pdf_p09_img1.png', 'pdf_p09_img1.png', 'seed/pdf_p09_img1.png', '/api/public/media/seed/pdf_p09_img1.png', 'image/png', 180000, 'IoT & Embedded Systems Development', FALSE),
(9, 'pdf_p10_img3.png', 'pdf_p10_img3.png', 'seed/pdf_p10_img3.png', '/api/public/media/seed/pdf_p10_img3.png', 'image/png', 240000, 'Software Product Development & Dashboards', FALSE),
(10, 'pdf_p11_img2.png', 'pdf_p11_img2.png', 'seed/pdf_p11_img2.png', '/api/public/media/seed/pdf_p11_img2.png', 'image/png', 195000, 'Assembly Electronics & Smart Devices', FALSE),
(11, 'pdf_p13_img1.png', 'pdf_p13_img1.png', 'seed/pdf_p13_img1.png', '/api/public/media/seed/pdf_p13_img1.png', 'image/png', 320000, 'Emmanuel Luhera - Developer', FALSE),
(12, 'placeholder-team-ceo.svg', 'placeholder-team-ceo.svg', 'seed/placeholders/placeholder-team-ceo.svg', '/api/public/media/seed/placeholders/placeholder-team-ceo.svg', 'image/svg+xml', 1200, 'Albutius Lweyendela - Founder & CEO', TRUE),
(13, 'placeholder-choose-1.svg', 'placeholder-choose-1.svg', 'seed/placeholders/placeholder-choose-1.svg', '/api/public/media/seed/placeholders/placeholder-choose-1.svg', 'image/svg+xml', 1200, 'Why Choose CO-TRONICS', TRUE),
(14, 'placeholder-choose-2.svg', 'placeholder-choose-2.svg', 'seed/placeholders/placeholder-choose-2.svg', '/api/public/media/seed/placeholders/placeholder-choose-2.svg', 'image/svg+xml', 1200, 'Why Trust CO-TRONICS', TRUE),
(15, 'placeholder-contact.svg', 'placeholder-contact.svg', 'seed/placeholders/placeholder-contact.svg', '/api/public/media/seed/placeholders/placeholder-contact.svg', 'image/svg+xml', 1200, 'Contact CO-TRONICS', TRUE),
(16, 'placeholder-blog-1.svg', 'placeholder-blog-1.svg', 'seed/placeholders/placeholder-blog-1.svg', '/api/public/media/seed/placeholders/placeholder-blog-1.svg', 'image/svg+xml', 1200, '[Blog Cover 1]', TRUE),
(17, 'placeholder-blog-2.svg', 'placeholder-blog-2.svg', 'seed/placeholders/placeholder-blog-2.svg', '/api/public/media/seed/placeholders/placeholder-blog-2.svg', 'image/svg+xml', 1200, '[Blog Cover 2]', TRUE),
(18, 'placeholder-blog-3.svg', 'placeholder-blog-3.svg', 'seed/placeholders/placeholder-blog-3.svg', '/api/public/media/seed/placeholders/placeholder-blog-3.svg', 'image/svg+xml', 1200, '[Blog Cover 3]', TRUE),
(19, 'placeholder-testimonial-1.svg', 'placeholder-testimonial-1.svg', 'seed/placeholders/placeholder-testimonial-1.svg', '/api/public/media/seed/placeholders/placeholder-testimonial-1.svg', 'image/svg+xml', 1200, '[Client 1]', TRUE),
(20, 'placeholder-testimonial-2.svg', 'placeholder-testimonial-2.svg', 'seed/placeholders/placeholder-testimonial-2.svg', '/api/public/media/seed/placeholders/placeholder-testimonial-2.svg', 'image/svg+xml', 1200, '[Client 2]', TRUE),
(21, 'placeholder-testimonial-3.svg', 'placeholder-testimonial-3.svg', 'seed/placeholders/placeholder-testimonial-3.svg', '/api/public/media/seed/placeholders/placeholder-testimonial-3.svg', 'image/svg+xml', 1200, '[Client 3]', TRUE),
(22, 'placeholder-client-1.svg', 'placeholder-client-1.svg', 'seed/placeholders/placeholder-client-1.svg', '/api/public/media/seed/placeholders/placeholder-client-1.svg', 'image/svg+xml', 1200, '[Client Logo 1]', TRUE),
(23, 'placeholder-client-2.svg', 'placeholder-client-2.svg', 'seed/placeholders/placeholder-client-2.svg', '/api/public/media/seed/placeholders/placeholder-client-2.svg', 'image/svg+xml', 1200, '[Client Logo 2]', TRUE),
(24, 'placeholder-client-3.svg', 'placeholder-client-3.svg', 'seed/placeholders/placeholder-client-3.svg', '/api/public/media/seed/placeholders/placeholder-client-3.svg', 'image/svg+xml', 1200, '[Client Logo 3]', TRUE),
(25, 'placeholder-client-4.svg', 'placeholder-client-4.svg', 'seed/placeholders/placeholder-client-4.svg', '/api/public/media/seed/placeholders/placeholder-client-4.svg', 'image/svg+xml', 1200, '[Client Logo 4]', TRUE),
(26, 'placeholder-client-5.svg', 'placeholder-client-5.svg', 'seed/placeholders/placeholder-client-5.svg', '/api/public/media/seed/placeholders/placeholder-client-5.svg', 'image/svg+xml', 1200, '[Client Logo 5]', TRUE),
(27, 'placeholder-client-6.svg', 'placeholder-client-6.svg', 'seed/placeholders/placeholder-client-6.svg', '/api/public/media/seed/placeholders/placeholder-client-6.svg', 'image/svg+xml', 1200, '[Client Logo 6]', TRUE),
(28, 'placeholder-404.svg', 'placeholder-404.svg', 'seed/placeholders/placeholder-404.svg', '/api/public/media/seed/placeholders/placeholder-404.svg', 'image/svg+xml', 1200, '404 Page Not Found', TRUE);

SELECT setval('media_assets_id_seq', 28);

-- 2. Company Profile (Exact content from CO-company profile1.pdf)
INSERT INTO company_profile (id, name, short_name, tagline, overview, vision, mission, objectives_json, history, core_philosophy, founding_year, registration_number, experience_years)
VALUES (
    1,
    'CO-TRONICS TECHNOLOGY',
    'CO-TRONICS',
    'Turns ideas, problems, and concepts into practical physical and digital technological solutions.',
    'CO-TRONICS TECHNOLOGY is a Tanzanian technology company focused on the design, development, manufacturing, integration, and deployment of innovative technological solutions. We combine 3D printing, embedded electronics, IoT, software development, smart devices, and emerging technologies such as Artificial Intelligence and Machine Learning to transform ideas and real-world challenges into practical solutions.',
    'To become a leading African technology company in designing, developing, manufacturing, and deploying innovative technological solutions that transform ideas into impactful products and systems for Tanzania and the world.',
    'To transform ideas and real-world challenges into affordable, reliable, secure, and innovative technological solutions through engineering, digital technologies, electronics, software, IoT, embedded systems, and advanced manufacturing.',
    '["Promote technological innovation in Tanzania by developing solutions that address real-world problems.","Support local manufacturing through 3D printing, electronics assembly, circuit design, prototyping, and smart-device development.","Develop locally relevant technological products for individuals, businesses, institutions, and government organizations.","Support students, universities, researchers, and innovators in developing prototypes, Final Year Projects, and proof-of-concept systems.","Develop software products that solve operational and business problems.","Integrate emerging technologies including IoT, Artificial Intelligence, Machine Learning, NFC, automation, sensors, and embedded systems.","Reduce dependence on imported replacement parts and technological solutions by enabling local design and manufacturing.","Contribute to Tanzania''s technological development toward 2050 through innovation, skills development, local production, and technology entrepreneurship."]',
    'CO-TRONICS TECHNOLOGY was established from a passion for technology, engineering, innovation, and problem-solving. Recognizing that individuals, students, businesses, and institutions have unique problems that cannot always be solved by imported off-the-shelf products, CO-TRONICS combines digital design, 3D manufacturing, electronics, embedded systems, IoT, and software development to build local, scalable solutions.',
    'Identify a problem. Design a solution. Build it. Deploy it. Create impact. Contributing to Tanzania''s Technological Development 2050 by transitioning from technology consumption toward technology creation and manufacturing.',
    2024,
    '[Registration Number]',
    5
);
SELECT setval('company_profile_id_seq', 1);

-- 3. Branding Settings (CO-TRONICS Navy, Crimson Red, Orange)
INSERT INTO branding_settings (id, logo_light_id, logo_dark_id, favicon_id, primary_color, secondary_color, accent_color, hero_gradient, text_heading_color, text_body_color, bg_light_color)
VALUES (
    1, 1, 2, 3,
    '#AB1F23',
    '#041F3E',
    '#F7921C',
    'linear-gradient(135deg, #021124 0%, #041F3E 55%, #6E1318 100%)',
    '#041F3E',
    '#4A5568',
    '#F1F2F2'
);
SELECT setval('branding_settings_id_seq', 1);

-- 4. Contact Info (from PDF p. 15)
INSERT INTO contact_info (id, phone, email, website, address, city, country, map_embed_url, opening_hours, whatsapp_number, branches_json)
VALUES (
    1,
    '+255 XXX XXX XXX',
    'info@co-tronicstechnology.co.tz',
    'www.co-tronicstechnology.co.tz',
    'Dodoma, Tanzania',
    'Dodoma',
    'Tanzania',
    'https://www.google.com/maps?q=Dodoma,Tanzania&output=embed',
    'Mon - Fri: 08:00 - 17:00 EAT',
    '+255 XXX XXX XXX',
    '[{"name":"Dodoma Headquarters","address":"Dodoma, Tanzania","phone":"+255 XXX XXX XXX","email":"info@co-tronicstechnology.co.tz"}]'
);
SELECT setval('contact_info_id_seq', 1);

-- 5. Social Links (from PDF p. 15)
INSERT INTO social_links (id, platform, url, icon_class, sort_order, is_visible) VALUES
(1, 'Instagram', 'https://instagram.com/co.tronics', 'fab fa-instagram', 1, TRUE),
(2, 'Facebook', 'https://facebook.com', 'fab fa-facebook-f', 2, TRUE),
(3, 'LinkedIn', 'https://linkedin.com', 'fab fa-linkedin-in', 3, TRUE),
(4, 'X / Twitter', 'https://x.com', 'fab fa-twitter', 4, TRUE);
SELECT setval('social_links_id_seq', 4);

-- 6. Navigation Items
INSERT INTO navigation_items (id, label, url, parent_id, location, sort_order, is_visible, is_cta) VALUES
(1, 'Home', '/', NULL, 'HEADER', 1, TRUE, FALSE),
(2, 'About Us', '/about', NULL, 'HEADER', 2, TRUE, FALSE),
(3, 'Services', '/services', NULL, 'HEADER', 3, TRUE, FALSE),
(4, 'Portfolio', '/portfolio', NULL, 'HEADER', 4, TRUE, FALSE),
(5, 'Pages', '#', NULL, 'HEADER', 5, TRUE, FALSE),
(6, 'Blog', '/blog', NULL, 'HEADER', 6, TRUE, FALSE),
(7, 'Contact', '/contact', NULL, 'HEADER', 7, TRUE, FALSE),
(8, 'Get Support', '/contact', NULL, 'HEADER', 8, TRUE, TRUE),
(9, 'Team', '/team', 5, 'HEADER', 1, TRUE, FALSE),
(10, 'Pricing', '/pricing', 5, 'HEADER', 2, TRUE, FALSE),
(11, 'FAQ', '/faq', 5, 'HEADER', 3, TRUE, FALSE),
(12, 'Coming Soon', '/coming-soon', 5, 'HEADER', 4, TRUE, FALSE),
(13, 'Terms & Conditions', '/terms-conditions', 5, 'HEADER', 5, TRUE, FALSE),
(14, 'Privacy Policy', '/privacy-policy', 5, 'HEADER', 6, TRUE, FALSE),
-- Footer Services
(15, '3D Design & Printing', '/services/3d-design-manufacturing', NULL, 'FOOTER_SERVICES', 1, TRUE, FALSE),
(16, 'IoT & Embedded Systems', '/services/iot-embedded-systems', NULL, 'FOOTER_SERVICES', 2, TRUE, FALSE),
(17, 'Software Development', '/services/software-product-development', NULL, 'FOOTER_SERVICES', 3, TRUE, FALSE),
(18, 'Electronics & Smart Devices', '/services/electronics-smart-devices', NULL, 'FOOTER_SERVICES', 4, TRUE, FALSE),
-- Footer Useful Links
(19, 'About Us', '/about', NULL, 'FOOTER_USEFUL', 1, TRUE, FALSE),
(20, 'Our Portfolio', '/portfolio', NULL, 'FOOTER_USEFUL', 2, TRUE, FALSE),
(21, 'Contact Us', '/contact', NULL, 'FOOTER_USEFUL', 3, TRUE, FALSE),
(22, 'Privacy Policy', '/privacy-policy', NULL, 'FOOTER_USEFUL', 4, TRUE, FALSE),
(23, 'Terms & Conditions', '/terms-conditions', NULL, 'FOOTER_USEFUL', 5, TRUE, FALSE);
SELECT setval('navigation_items_id_seq', 23);

-- 7. Hero Slides
INSERT INTO hero_slides (id, variant, eyebrow, heading, subheading, cta_primary_text, cta_primary_url, cta_secondary_text, cta_secondary_url, media_id, sort_order, is_active)
VALUES (
    1,
    'HOME_1',
    'DESIGN • DEVELOP • MANUFACTURE • INTEGRATE',
    'Turning Ideas into Practical Physical & Digital Solutions',
    'CO-TRONICS TECHNOLOGY is a Tanzanian technology company combining 3D printing, embedded electronics, IoT, AI/ML, and custom software to build locally engineered solutions.',
    'Our Services',
    '/services',
    'Contact Us',
    '/contact',
    4,
    1,
    TRUE
);
SELECT setval('hero_slides_id_seq', 1);

-- 8. Page Sections (Controls visibility & copy of Home/About sections)
INSERT INTO page_sections (page_slug, section_key, eyebrow, title, subtitle, description, content_json, media_id, sort_order, is_visible) VALUES
('home', 'services', 'WHAT WE PROVIDE', 'Our Services', NULL, 'Bridging the gap between an idea and a usable physical or digital product.', '{}', NULL, 1, TRUE),
('home', 'about', 'ABOUT OUR COMPANY', 'Engineering Tanzania''s Technological Future', NULL, 'CO-TRONICS TECHNOLOGY contributes to Tanzania''s technological development toward 2050 by encouraging local innovation, manufacturing, and digital transformation.', '{"skills":[{"label":"3D Design & Manufacturing","value":92},{"label":"IoT & Embedded Systems","value":88},{"label":"Software & AI Development","value":90}]}', 6, 2, TRUE),
('home', 'why_choose', 'WHY CHOOSE US?', 'Multidisciplinary Engineering Under One Roof', NULL, 'Rather than operating as isolated departments, we combine 3D design, electronics, embedded systems, IoT, and software into complete smart products.', '{"items":["FDM & Resin 3D Printing","Custom PCB & Circuit Design","ESP32 & Embedded IoT","AI & Machine Learning Apps","Student & Research Prototypes","Local Replacement Parts"]}', 13, 3, TRUE),
('home', 'why_trust', 'TARGET CUSTOMERS', 'Built for Individuals, Students, Startups & Enterprises', NULL, 'Whether you need a single 3D-printed replacement part, a university Final Year Project prototype, or enterprise automation software, we build around your exact requirements.', '{"items":["Individuals & Custom Parts","University & FYP Students","Startups & Prototypes","Businesses & Automation","Universities & Labs","Government & Institutions"]}', 14, 4, TRUE),
('home', 'portfolio', 'RECENT WORKS & PRODUCTS', 'Our Portfolio', NULL, 'Explore our proprietary software platforms and custom hardware/3D engineering builds.', '{}', NULL, 5, TRUE),
('home', 'counters', 'OUR IMPACT', 'Milestones', NULL, '', '{}', NULL, 6, TRUE),
('home', 'testimonials', 'OUR TESTIMONIAL', 'Client Feedback', NULL, 'Placeholder testimonials ready to be replaced from /admin.', '{}', NULL, 7, TRUE),
('home', 'team', 'TEAM MEMBER', 'Expert Multidisciplinary Team', NULL, 'Technology • Engineering • Creativity • Innovation', '{}', NULL, 8, TRUE),
('home', 'blog', 'BLOG & ARTICLE', 'Recent Updates', NULL, '', '{}', NULL, 9, TRUE),
('home', 'partners', 'TRUSTED PARTNERS', 'Our Customers & Collaborators', NULL, '', '{}', NULL, 10, TRUE),
('home', 'hire_cta', 'LET''S BUILD SOMETHING TOGETHER', 'Transform Your Idea Into a Real Product', NULL, 'Whether you have an idea, a technical challenge, or a product concept, CO-TRONICS TECHNOLOGY is ready to work with you.', '{}', NULL, 11, TRUE),
('home', 'contact', 'LET''S TALK', 'Contact Us', NULL, 'Reach our Dodoma engineering team to discuss your prototype, IoT system, or software project.', '{}', 15, 12, TRUE);

-- 9. Services (4 Core Services from PDF pp. 8-11 + 2 Specialized Pillars)
INSERT INTO services (id, title, slug, short_description, full_description, icon_class, features_json, media_id, sort_order, status) VALUES
(1, '3D Design, Manufacturing & Products', '3d-design-manufacturing', 'Turning digital ideas into physical objects using precision FDM and resin 3D printing for prototypes, enclosures, and replacement parts.', '<p>CO-TRONICS provides 3D design and manufacturing services using FDM and resin 3D printing technologies. We support both low-volume production and scalable manufacturing, turning digital ideas into physical objects.</p><p>Our philosophy: <em>"A digital idea transformed into a physical object. CO-TRONICS | Print Your Idea to Life."</em></p>', 'bi-box-seam', '["Custom 3D product design","Functional components & replacement parts","Mechanical & university prototypes","Final Year Project components","Custom keyholders, name tags & LED badges","Product enclosures & 3D text products"]', 7, 1, 'PUBLISHED'),
(2, 'IoT & Embedded System Development', 'iot-embedded-systems', 'Connecting technology to the real world with custom microcontrollers, ESP32/ESP systems, sensors, RFID/NFC, and smart monitoring.', '<p>CO-TRONICS designs and develops custom embedded and IoT systems tailored to real-world problems. Instead of forcing an institution or business to adapt to an off-the-shelf product, we engineer systems around actual requirements.</p>', 'bi-cpu', '["IoT & smart monitoring systems","ESP32 / ESP-based microcontrollers","Sensor integration & automation","RFID & NFC solutions","University, FYP & research proof-of-concept systems"]', 8, 2, 'PUBLISHED'),
(3, 'Software Product Development', 'software-product-development', 'Custom software platforms, IoT dashboards, remote monitoring systems, and AI/ML-powered applications for businesses and institutions.', '<p>CO-TRONICS develops custom software and proprietary software products for individuals, businesses, and institutions, operating independently or integrated seamlessly with physical devices and IoT hardware.</p>', 'bi-code-slash', '["Remote monitoring systems","Real-time IoT dashboards","AI & Machine Learning applications","Business management & inventory software","Proprietary SaaS platforms (OCCASSIA, SIMS, CPAY)"]', 9, 3, 'PUBLISHED'),
(4, 'Assembly Electronics & Smart Devices', 'electronics-smart-devices', 'End-to-end hardware engineering from Concept and Circuit Design through PCB, BOM, Enclosure, Assembly, Testing, and Finished Product.', '<p>From Circuit to Finished Product: CO-TRONICS develops and manufactures electronic and smart technological products through a complete engineering pipeline: Concept → Circuit Design → PCB → BOM → Prototype → Enclosure → Assembly → Testing → Product.</p>', 'bi-motherboard', '["Electronic circuit & PCB design","Bill of Materials (BOM) & component sourcing","Electronics assembly & embedded programming","Sensor-based & smart device development","3D-printed enclosures & product testing"]', 10, 4, 'PUBLISHED'),
(5, 'AI, Machine Learning & Cybersecurity', 'ai-ml-cybersecurity', 'Integrating emerging artificial intelligence, machine learning models, and secure-by-design digital architectures into local solutions.', '<p>Our multidisciplinary team integrates Artificial Intelligence, Machine Learning, and Cybersecurity best practices across software and connected hardware systems.</p>', 'bi-shield-check', '["AI-powered predictive analytics","Computer vision & smart automation","Secure firmware & API architecture","Data protection & access control"]', 5, 5, 'PUBLISHED'),
(6, 'Student, Startup & R&D Prototyping', 'student-startup-prototyping', 'Dedicated technical mentorship and rapid prototyping for university Final Year Projects, startups, and institutional R&D labs.', '<p>We empower students, universities, researchers, and startups in Tanzania to transform theoretical concepts into working physical and digital prototypes.</p>', 'bi-mortarboard', '["Final Year Project hardware & software","Proof-of-concept validation","Laboratory automation devices","Startup MVP engineering"]', 6, 6, 'PUBLISHED');
SELECT setval('services_id_seq', 6);

-- 10. Portfolio Categories & Items (Proprietary Products from PDF p. 10 + Hardware)
INSERT INTO portfolio_categories (id, name, slug, sort_order) VALUES
(1, 'Software Platforms', 'software-platforms', 1),
(2, 'IoT & Embedded', 'iot-embedded', 2),
(3, '3D Printing & Hardware', '3d-printing-hardware', 3);
SELECT setval('portfolio_categories_id_seq', 3);

INSERT INTO portfolio_items (id, title, slug, category_id, client_name, completed_date, summary, full_description, live_url, media_id, sort_order, status) VALUES
(1, 'OCCASSIA | Event Management Platform', 'occassia-event-platform', 1, 'CO-TRONICS Proprietary Product', 'In Development', 'An event management platform designed to simplify event organization, ticketing, and coordination.', '<p><strong>OCCASSIA</strong> is a CO-TRONICS-owned software product designed to simplify event organization and management for organizers, institutions, and attendees.</p>', '#', 9, 1, 'PUBLISHED'),
(2, 'SIMS | Smart Inventory & Remote Monitoring', 'sims-inventory-monitoring', 1, 'CO-TRONICS Proprietary Product', 'In Development', 'A system designed for inventory management and remote device/stock monitoring.', '<p><strong>SIMS</strong> combines business inventory management with remote monitoring capabilities, bridging physical operations and real-time digital oversight.</p>', '#', 9, 2, 'PUBLISHED'),
(3, 'CPAY | Digital Payment Platform Concept', 'cpay-payment-platform', 1, 'CO-TRONICS Proprietary Product', 'Concept', 'A technology platform concept focused on streamlined digital payment-related solutions.', '<p><strong>CPAY</strong> represents CO-TRONICS''s long-term product roadmap toward scalable fintech and payment-related software solutions.</p>', '#', 9, 3, 'PUBLISHED'),
(4, 'Custom FDM & Resin 3D Enclosures & Parts', 'custom-3d-enclosures', 3, 'Various Clients & Students', 'Ongoing', 'Precision 3D-printed mechanical prototypes, replacement parts, LED badges, and custom product enclosures.', '<p>Locally designed and 3D-printed functional components, replacement parts, and custom enclosures reducing reliance on imported parts.</p>', '#', 7, 4, 'PUBLISHED'),
(5, 'ESP32 Smart Sensor & NFC/RFID Node', 'esp32-smart-sensor-node', 2, 'Institutional R&D', 'Ongoing', 'Custom microcontroller + sensor + RFID/NFC embedded node for real-time telemetry and access control.', '<p>End-to-end embedded hardware and dashboard integration built on ESP32 microcontrollers and custom PCB assemblies.</p>', '#', 8, 5, 'PUBLISHED'),
(6, 'End-to-End Smart Device Assembly', 'smart-device-assembly', 2, 'CO-TRONICS Hardware Lab', 'Ongoing', 'Complete hardware pipeline from circuit schematic and PCB layout to 3D enclosure and tested smart device.', '<p>Demonstrating CO-TRONICS''s Concept → Circuit Design → PCB → BOM → Prototype → Enclosure → Assembly → Testing → Product workflow.</p>', '#', 10, 6, 'PUBLISHED');
SELECT setval('portfolio_items_id_seq', 6);

-- 11. Pricing Plans (Default TZS currency, clearly marked placeholders)
INSERT INTO pricing_plans (id, name, price_amount, currency, billing_period, description, features_json, is_highlighted, cta_text, sort_order, status) VALUES
(1, 'Prototype / Student', 150000.00, 'TZS', '/project', '[Placeholder tier for student & rapid 3D/electronics prototypes]', '["3D CAD Design & FDM Print","Basic Microcontroller Setup","Technical Consultation","[Placeholder Feature 4]","[Placeholder Feature 5]"]', FALSE, 'Request Quote', 1, 'PUBLISHED'),
(2, 'Business / IoT', 850000.00, 'TZS', '/solution', '[Placeholder tier for custom business software & IoT integration]', '["Custom Software or Dashboard","IoT Sensor & ESP32 Integration","Custom 3D Enclosure","Deployment & Testing","[Placeholder Support SLA]"]', TRUE, 'Get Started', 2, 'PUBLISHED'),
(3, 'Enterprise / R&D', 2500000.00, 'TZS', '/system', '[Placeholder tier for full PCB manufacturing & enterprise platforms]', '["Full PCB & BOM Engineering","AI / ML Analytics Integration","Dedicated Engineering Team","On-site Deployment in Tanzania","[Placeholder Maintenance Plan]"]', FALSE, 'Contact Us', 3, 'PUBLISHED');
SELECT setval('pricing_plans_id_seq', 3);

-- 12. Team Members (Real members from PDF p. 13 + 2 labelled placeholders)
INSERT INTO team_members (id, name, role, bio, photo_id, social_json, sort_order, status) VALUES
(1, 'Albutius Lweyendela', 'Founder & CEO', 'Leading CO-TRONICS TECHNOLOGY''s vision to build locally engineered physical and digital solutions in Tanzania.', 12, '{"linkedin":"#","instagram":"https://instagram.com/co.tronics"}', 1, 'PUBLISHED'),
(2, 'Emmanuel Luhera', 'Developer', 'Multidisciplinary developer building software systems, IoT integrations, and digital platforms.', 11, '{"linkedin":"#","github":"#"}', 2, 'PUBLISHED'),
(3, '[Team Member 3 Name]', '[Hardware / Embedded Engineer]', '[Placeholder bio: update in Admin → Team]', 12, '{}', 3, 'PUBLISHED'),
(4, '[Team Member 4 Name]', '[3D Design & Manufacturing Lead]', '[Placeholder bio: update in Admin → Team]', 12, '{}', 4, 'PUBLISHED');
SELECT setval('team_members_id_seq', 4);

-- 13. Testimonials (Obvious placeholders per Rule 8)
INSERT INTO testimonials (id, author_name, role, company, quote, rating, photo_id, is_approved, sort_order) VALUES
(1, '[Client Name 1]', '[Role / Title]', '[Organization Name]', '[Testimonial text: replace with verified client feedback in Admin → Testimonials.]', 5, 19, TRUE, 1),
(2, '[Client Name 2]', '[University / Student]', '[Institution Name]', '[Testimonial text: replace with verified student or partner feedback in Admin → Testimonials.]', 5, 20, TRUE, 2),
(3, '[Client Name 3]', '[Operations Manager]', '[Business Name]', '[Testimonial text: replace with verified client feedback in Admin → Testimonials.]', 5, 21, TRUE, 3);
SELECT setval('testimonials_id_seq', 3);

-- 14. Partners (Obvious placeholders)
INSERT INTO partners (id, name, website_url, logo_id, sort_order, is_visible) VALUES
(1, '[Client Name 1]', '#', 22, 1, TRUE),
(2, '[Client Name 2]', '#', 23, 2, TRUE),
(3, '[Client Name 3]', '#', 24, 3, TRUE),
(4, '[Client Name 4]', '#', 25, 4, TRUE),
(5, '[Client Name 5]', '#', 26, 5, TRUE),
(6, '[Client Name 6]', '#', 27, 6, TRUE);
SELECT setval('partners_id_seq', 6);

-- 15. Statistics (Factual capabilities count + clearly labelled placeholders)
INSERT INTO statistics (id, label, stat_value, prefix, suffix, icon_class, sort_order, is_visible) VALUES
(1, 'Core Engineering Disciplines', 13, '', '+', 'bi-cpu', 1, TRUE),
(2, 'Proprietary Products in R&D', 3, '', '', 'bi-layers', 2, TRUE),
(3, '[Completed Projects]', 50, '', '+', 'bi-check2-circle', 3, TRUE),
(4, 'Vision Horizon', 2050, '', '', 'bi-globe-africa', 4, TRUE);
SELECT setval('statistics_id_seq', 4);

-- 16. FAQs
INSERT INTO faqs (id, question, answer, category, sort_order, status) VALUES
(1, 'What services does CO-TRONICS TECHNOLOGY offer?', 'We combine 3D design & printing (FDM & resin), IoT & embedded systems (ESP32, RFID/NFC, sensors), custom software & AI/ML development, and electronics PCB assembly & smart device manufacturing.', 'Services', 1, 'PUBLISHED'),
(2, 'Do you support university students and Final Year Projects?', 'Yes. We actively support students, universities, researchers, and innovators with prototypes, Final Year Projects, 3D-printed components, IoT setups, and proof-of-concept systems.', 'Students', 2, 'PUBLISHED'),
(3, 'Where is CO-TRONICS TECHNOLOGY located?', 'Our headquarters is in Dodoma, Tanzania, serving individuals, startups, businesses, universities, and institutions across Tanzania and beyond.', 'General', 3, 'PUBLISHED'),
(4, 'Can you manufacture custom replacement parts that are no longer on the market?', 'Yes. Using 3D scanning/CAD design and FDM or resin 3D printing, we design and manufacture functional replacement parts and custom enclosures locally.', '3D Printing', 4, 'PUBLISHED');
SELECT setval('faqs_id_seq', 4);

-- 17. Blog Categories & Posts (Placeholders)
INSERT INTO blog_categories (id, name, slug) VALUES
(1, '3D Printing & Hardware', '3d-printing-hardware'),
(2, 'IoT & Embedded', 'iot-embedded'),
(3, 'Software & AI', 'software-ai');
SELECT setval('blog_categories_id_seq', 3);

INSERT INTO blog_posts (id, title, slug, category_id, author_name, excerpt, content_html, tags_json, cover_media_id, published_at, status) VALUES
(1, '[Article Title: Local 3D Manufacturing in Tanzania]', 'local-3d-manufacturing-tanzania', 1, 'CO-TRONICS Team', '[Placeholder article excerpt: edit or replace in Admin → Blog / News.]', '<p>[Placeholder blog content. Replace this article from Admin → Blog / News.]</p>', '["3D Printing","Manufacturing","Tanzania"]', 16, NOW(), 'PUBLISHED'),
(2, '[Article Title: Building Custom IoT & Embedded Systems]', 'building-custom-iot-embedded-systems', 2, 'CO-TRONICS Team', '[Placeholder article excerpt: edit or replace in Admin → Blog / News.]', '<p>[Placeholder blog content. Replace this article from Admin → Blog / News.]</p>', '["IoT","ESP32","Embedded"]', 17, NOW(), 'PUBLISHED'),
(3, '[Article Title: Tanzania Technological Development 2050]', 'tanzania-technological-development-2050', 3, 'CO-TRONICS Team', '[Placeholder article excerpt: edit or replace in Admin → Blog / News.]', '<p>[Placeholder blog content. Replace this article from Admin → Blog / News.]</p>', '["Vision 2050","Software","Innovation"]', 18, NOW(), 'PUBLISHED');
SELECT setval('blog_posts_id_seq', 3);

-- 18. SEO & Legal
INSERT INTO seo_metadata (page_slug, meta_title, meta_description, robots) VALUES
('home', 'CO-TRONICS TECHNOLOGY | 3D Printing, IoT, Embedded Systems & Software in Tanzania', 'CO-TRONICS TECHNOLOGY turns ideas, problems, and concepts into practical physical and digital technological solutions in Dodoma, Tanzania.', 'index, follow'),
('about', 'About Us | CO-TRONICS TECHNOLOGY', 'Learn about CO-TRONICS TECHNOLOGY''s vision, mission, objectives, and Tanzania Technological Development 2050 philosophy.', 'index, follow'),
('services', 'Our Services | CO-TRONICS TECHNOLOGY', '3D Design & Manufacturing, IoT & Embedded Systems, Software Product Development, and Electronics Assembly.', 'index, follow'),
('portfolio', 'Portfolio & Products | CO-TRONICS TECHNOLOGY', 'Explore OCCASSIA, SIMS, CPAY, and custom hardware/3D engineering projects.', 'index, follow'),
('contact', 'Contact Us | CO-TRONICS TECHNOLOGY', 'Get in touch with CO-TRONICS TECHNOLOGY in Dodoma, Tanzania.', 'index, follow');

INSERT INTO legal_documents (doc_type, title, content_html, copyright_text) VALUES
('PRIVACY_POLICY', 'Privacy Policy', '<h3>1. Information We Collect</h3><p>[Placeholder Privacy Policy for CO-TRONICS TECHNOLOGY. Update in Admin → Legal.]</p>', '© 2026 CO-TRONICS TECHNOLOGY. All Rights Reserved.'),
('TERMS_CONDITIONS', 'Terms & Conditions', '<h3>1. Acceptance of Terms</h3><p>[Placeholder Terms & Conditions for CO-TRONICS TECHNOLOGY. Update in Admin → Legal.]</p>', '© 2026 CO-TRONICS TECHNOLOGY. All Rights Reserved.');

INSERT INTO site_settings (setting_key, setting_value, is_secret) VALUES
('maintenance_mode', 'false', FALSE),
('analytics_id', '', FALSE),
('smtp_host', '', FALSE),
('smtp_port', '587', FALSE),
('smtp_user', '', FALSE),
('smtp_password', '', TRUE);
