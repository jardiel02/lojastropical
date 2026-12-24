-- Pedido do Jardiel (24/12/2026): tirar do site os produtos cujas fotos ficaram ruins.
-- Só despublica (UNPUBLISHED): o produto continua no banco e volta mudando o status.
UPDATE "products"
SET "status" = 'UNPUBLISHED', "updated_at" = now()
WHERE "erp_code" IN ('9380', '9391', '8965', '9947', '9800', '2306', '9940', '7914', '696', '9934', '7556', '7995')
  AND "status" = 'PUBLISHED';
