-- Disposable, non-sensitive research fixture. Adds one published configuration
-- so the Silver + 15-inch combination is intentionally unavailable.
INSERT IGNORE INTO catalog_product_variants
  (id, product_id, sku, color, size, memory, storage, color_hex, price,
   compare_at_price, availability, max_quantity, publication_status,
   display_order, created_at, updated_at)
SELECT '50000000-0000-4000-8000-000000000053', id, 'UC005-DEMO-3',
       'Gray', '15-inch', '16GB', '512GB SSD', '#8E9295', 1699, NULL,
       'IN_STOCK', 5, 'PUBLISHED', 2, NOW(3), NOW(3)
FROM catalog_products WHERE slug = 'uc005-research-demo';
