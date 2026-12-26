-- 26/12/2026: o Jardiel refez as fotos (pasta "Revisao IA"). Voltam ao site os produtos escondidos em 24/12
-- por foto ruim que agora têm todas as fotos novas.
UPDATE "products"
SET "status" = 'PUBLISHED', "updated_at" = now()
WHERE "erp_code" IN ('2306', '7556', '7914', '7995', '9391', '9800', '9934', '696')
  AND "status" = 'UNPUBLISHED';
