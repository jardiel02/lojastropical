-- 26/12/2026: o Jardiel pediu que os produtos que ele já tinha mandado tirar não voltem ao site.
-- Desfaz a volta feita em 20261226130000_volta_produtos_foto_nova.
UPDATE "products"
SET "status" = 'UNPUBLISHED', "updated_at" = now()
WHERE "erp_code" IN ('2306', '7556', '7914', '7995', '9391', '9800', '9934', '696')
  AND "status" = 'PUBLISHED';
