UPDATE portfolio_items
SET title = 'FikaGo | Food Delivery',
    summary = 'Browse nearby restaurants, explore menus and order meals for delivery in Tanzania.',
    full_description = '<p>FikaGo helps customers decide what to eat and order from nearby restaurants. Shoppers can start with a favourite restaurant or browse by food category.</p><p>The homepage puts the menu and ordering options side by side. A separate rider page gives delivery riders their own way into the platform.</p>',
    preview_image_url = '/fikago-preview.png', use_screenshot = FALSE, updated_at = NOW()
WHERE slug = 'fikago' AND deleted_at IS NULL AND rtrim(live_url, '/') = 'https://fikago.co.tz';
