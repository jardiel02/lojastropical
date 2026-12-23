-- Cozinha Telasul Diamante entrou no site sem o código do Sólidus (4336). Com ele, preço à vista e
-- estoque passam a vir da sincronização. Num banco vazio não faz nada: o seed já traz o código.
UPDATE "products" SET "erp_code" = '4336', "updated_at" = now()
WHERE "slug" = 'cozinha-telasul-diamante' AND "erp_code" IS NULL;

UPDATE "product_variants" SET "erp_code" = '4336', "sku" = '4336', "updated_at" = now()
WHERE "sku" = 'cozinha-telasul-diamante';

INSERT INTO "erp_mappings" ("id", "erp_system", "entity_type", "entity_id", "erp_code", "updated_at")
SELECT gen_random_uuid()::text, 'solidus', 'PRODUCT', "id", '4336', now()
FROM "products" WHERE "slug" = 'cozinha-telasul-diamante'
ON CONFLICT DO NOTHING;
