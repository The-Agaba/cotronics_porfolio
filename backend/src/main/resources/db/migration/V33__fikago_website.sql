UPDATE partners SET website_url='https://fikago.co.tz/', updated_at=NOW() WHERE lower(name)='fikago';

UPDATE portfolio_items SET sort_order=8 WHERE slug='sims-inventory-monitoring' AND sort_order=7;
INSERT INTO portfolio_items(title,slug,category_id,client_name,completed_date,summary,full_description,
    project_type,live_url,preview_image_url,sort_order,status)
SELECT 'FikaGo | Delivery Services','fikago',(SELECT id FROM portfolio_categories WHERE slug='software-platforms'),
    'FikaGo','Completed','A web presence for FikaGo, a Tanzanian delivery service.',
    '<p>FikaGo’s website gives customers a direct way to find the delivery service online. Visit FikaGo for current service information and delivery inquiries.</p>',
    'WEBSITE','https://fikago.co.tz/',m.public_url,7,'PUBLISHED'
FROM partners p JOIN media_assets m ON m.id=p.logo_id WHERE lower(p.name)='fikago'
AND NOT EXISTS (SELECT 1 FROM portfolio_items WHERE slug='fikago' OR rtrim(live_url,'/')='https://fikago.co.tz')
LIMIT 1;
