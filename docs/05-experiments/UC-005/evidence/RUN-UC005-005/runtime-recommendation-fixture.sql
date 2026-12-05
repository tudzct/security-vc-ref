-- Disposable UC-005 research data: populate each recommendation region.
INSERT IGNORE INTO catalog_product_recommendations (product_id, recommended_product_id, group_name, display_order)
SELECT p.id, r.id, g.group_name, 0
FROM catalog_products p
JOIN catalog_products r ON r.slug = 'demo-wireless-headphones'
JOIN (SELECT 'RELATED' AS group_name UNION ALL SELECT 'ACCESSORIES' UNION ALL SELECT 'BRAND_PRODUCTS' UNION ALL SELECT 'FEATURED') g
WHERE p.slug = 'uc005-research-demo';
