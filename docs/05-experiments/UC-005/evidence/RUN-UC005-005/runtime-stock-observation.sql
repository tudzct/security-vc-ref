-- Read-only observation of the non-sensitive UC-005 development variants.
SELECT sku, availability, max_quantity
FROM catalog_product_variants
WHERE sku LIKE 'UC005-DEMO-%'
ORDER BY sku;
