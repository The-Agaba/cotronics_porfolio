WITH cover AS (
    INSERT INTO media_assets(filename, original_filename, storage_path, public_url, mime_type, size_bytes, alt_text)
    VALUES ('cbotics.png','cbotics.png','seed/cbotics.png','/api/public/media/seed/cbotics.png',
            'image/png',1689926,'CBOTICS companion robot with a blue headset and smiling eyes')
    RETURNING id
), article AS (
    INSERT INTO blog_posts(title,slug,category_id,excerpt,content_html,cover_media_id,published_at,status)
    SELECT 'Meet CBOTICS, our AI-powered companion robot', 'meet-cbotics',
        (SELECT id FROM blog_categories WHERE slug='software-ai'),
        'The first CBOTICS samples are expected on January 31, 2027. Meet the project and find out how to get involved.',
        '<p>What makes a robot feel like a companion? A lot comes down to timing. A response that arrives a moment too late can make even a simple exchange feel awkward.</p>
<p>At Cotronics Technology, we’re developing and assembling <strong>CBOTICS</strong>, an autonomous, AI-powered companion robot. We expect our <strong>first product samples on January 31, 2027</strong>.</p>
<h3>Where the work comes together</h3>
<p>Software shapes how the companion responds. Embedded systems connect those decisions to the hardware. Bringing both together is where AI and robotics specialists can help turn an idea into a working sample.</p>
<h3>Have an idea for CBOTICS?</h3>
<p>Our original call for software developers, embedded systems engineers and AI and robotics specialists closed on November 15, 2026. For sample updates, new technical ideas or future collaboration opportunities, call <a href="tel:+255744204842">+255 744 204 842</a> and ask about CBOTICS.</p>',
        id, NOW(), 'PUBLISHED' FROM cover
    RETURNING id,title,excerpt
), notice AS (
    INSERT INTO newsletter(event_key,kind,subject,body,post_id)
    SELECT 'post:' || id,'BLOG','New article: ' || title,excerpt,id FROM article RETURNING id
)
INSERT INTO newsletter_delivery(newsletter_id, subscriber_id)
SELECT n.id,s.id FROM notice n CROSS JOIN newsletter_subscribers s WHERE s.is_active AND s.joined_at <= NOW();

UPDATE launch SET heading='CBOTICS | First product samples',
    description='Meet our AI-powered companion robot. Sign up for news about the first samples and how to see them.',
    campaign=gen_random_uuid(), revision=revision+1, arrives_at='2027-01-31 00:00:00+03'
WHERE id=1;
