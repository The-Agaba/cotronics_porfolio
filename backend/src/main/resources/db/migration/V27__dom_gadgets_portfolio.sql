-- The home page displays the first six published projects.
UPDATE portfolio_items
SET sort_order = (SELECT COALESCE(MAX(sort_order), 6) + 1 FROM portfolio_items
                  WHERE deleted_at IS NULL AND status = 'PUBLISHED'),
    updated_at = NOW()
WHERE slug = 'cpay-payment-platform' AND deleted_at IS NULL;

INSERT INTO portfolio_items
    (title, slug, category_id, client_name, completed_date, summary, full_description,
     project_type, live_url, preview_image_url, sort_order, status)
SELECT 'Dom Gadgets | Electronics Store', 'dom-gadgets',
    (SELECT id FROM portfolio_categories WHERE slug = 'software-platforms'),
    'Dom Gadgets', 'Completed',
    'An online store where shoppers in Tanzania can browse electronics, compare prices in Tanzanian shillings and save products for later.',
    '<p>Dom Gadgets brings laptops, phones and accessories together in one online store. Shoppers can search by product or brand, or browse categories when they are still deciding what to buy.</p>
<h3>Finding the right device</h3><p>Product listings show prices in Tanzanian shillings alongside details such as memory and storage. Shoppers can save items to a wishlist, then add their choices to the cart.</p>
<h3>Ordering and support</h3><p>The storefront lists delivery across Tanzania and payment options including M-Pesa, Airtel Money and cards. Customers can reach the support team directly from the store.</p>',
    'WEBSITE', 'https://domgadgets.co.tz/', '/dom-gadgets-preview.jpg', 3, 'PUBLISHED'
WHERE NOT EXISTS (SELECT 1 FROM portfolio_items
    WHERE slug = 'dom-gadgets' OR lower(rtrim(live_url, '/')) = 'https://domgadgets.co.tz');
