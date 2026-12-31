UPDATE portfolio_items
SET sort_order = CASE slug WHEN 'cpay-payment-platform' THEN 2 ELSE 7 END,
    updated_at = NOW()
WHERE slug IN ('cpay-payment-platform', 'sims-inventory-monitoring')
  AND deleted_at IS NULL;
