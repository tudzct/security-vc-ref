-- Disposable research data: give the existing sample product one valid,
-- published in-stock variant with no configuration option values.
INSERT IGNORE INTO catalog_product_variants
  (id, product_id, sku, color, size, memory, storage, color_hex, price,
   compare_at_price, availability, max_quantity, publication_status,
   display_order, created_at, updated_at)
SELECT '50000000-0000-4000-8000-000000000054', id, 'UC005-RELATED-1',
       NULL, NULL, NULL, NULL, NULL, price, NULL,
       'IN_STOCK', 5, 'PUBLISHED', 0, NOW(3), NOW(3)
FROM catalog_products WHERE slug = 'demo-wireless-headphones';
UPDATE catalog_products
SET default_variant_id = '50000000-0000-4000-8000-000000000054'
WHERE slug = 'demo-wireless-headphones' AND default_variant_id IS NULL;
