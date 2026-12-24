-- Pedido do Jardiel (24/12/2026): tirar do site os ar-condicionados abaixo de R$ 3.000.
-- Só despublica (UNPUBLISHED): o produto continua no banco e pode voltar mudando o status.
UPDATE "products"
SET "status" = 'UNPUBLISHED', "updated_at" = now()
WHERE "erp_code" IN ('3701', '3713', '3715', '3774') AND "status" = 'PUBLISHED';
