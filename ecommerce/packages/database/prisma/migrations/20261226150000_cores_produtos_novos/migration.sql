-- 26/12/2026: pedido do Jardiel, opção de cores nos produtos novos que têm mais de uma cor nas fotos.
-- A 1ª cor fica na variante que já existe; as outras viram variantes novas com o mesmo código do Sólidus e preço.
-- Cada cor aponta para a foto dela (image_url e product_images.variant_id). Só age em produto ainda sem cor.
CREATE TEMP TABLE cores_novas (code text, pos int, name text, hex text, img text, sku text);
INSERT INTO cores_novas VALUES
  ('5845',0,'Grafite e Freijó','#4a4d52','/img/p5845-01.jpg','5845-grafite-e-freijo'),
  ('5845',1,'Freijó','#b8895a','/img/p5845-02.jpg','5845-freijo'),
  ('5845',2,'Off White e Freijó','#efe9dc','/img/p5845-03.jpg','5845-off-white-e-freijo'),
  ('5846',0,'Grafite','#4a4d52','/img/p5846-01.jpg','5846-grafite'),
  ('5846',1,'Off White','#efe9dc','/img/p5846-02.jpg','5846-off-white'),
  ('5992',0,'Fendi e Freijó','#c8baa6','/img/p5992-01.jpg','5992-fendi-e-freijo'),
  ('5992',1,'Off White e Freijó','#efe9dc','/img/p5992-02.jpg','5992-off-white-e-freijo'),
  ('5992',2,'Grafite e Freijó','#4a4d52','/img/p5992-03.jpg','5992-grafite-e-freijo'),
  ('5992',3,'Branco e Freijó','#ffffff','/img/p5992-04.jpg','5992-branco-e-freijo'),
  ('5993',0,'Off White e Freijó','#efe9dc','/img/p5993-01.jpg','5993-off-white-e-freijo'),
  ('5993',1,'Grafite e Freijó','#4a4d52','/img/p5993-02.jpg','5993-grafite-e-freijo'),
  ('5993',2,'Fendi e Freijó','#c8baa6','/img/p5993-03.jpg','5993-fendi-e-freijo'),
  ('6080',0,'Branco','#ffffff','/img/p6080-01.jpg','6080-branco'),
  ('6080',1,'Branco e Rosa','#ffffff','/img/p6080-02.jpg','6080-branco-e-rosa'),
  ('6080',2,'Madeirado e Branco','#b07a45','/img/p6080-03.jpg','6080-madeirado-e-branco'),
  ('6082',0,'Branco e Rosa','#ffffff','/img/p6082-01.jpg','6082-branco-e-rosa'),
  ('6082',1,'Branco','#ffffff','/img/p6082-02.jpg','6082-branco'),
  ('6082',2,'Madeirado e Branco','#b07a45','/img/p6082-03.jpg','6082-madeirado-e-branco'),
  ('6083',0,'Branco e Rosa','#ffffff','/img/p6083-01.jpg','6083-branco-e-rosa'),
  ('6083',1,'Branco','#ffffff','/img/p6083-02.jpg','6083-branco'),
  ('6083',2,'Madeirado e Branco','#b07a45','/img/p6083-03.jpg','6083-madeirado-e-branco'),
  ('6223',0,'Branco e Madeirado','#ffffff','/img/p6223-01.jpg','6223-branco-e-madeirado'),
  ('6223',1,'Madeirado','#b07a45','/img/p6223-02.jpg','6223-madeirado'),
  ('6238',0,'Madeirado Claro','#c99a62','/img/p6238-01.jpg','6238-madeirado-claro'),
  ('6238',1,'Madeirado Escuro','#7a5232','/img/p6238-02.jpg','6238-madeirado-escuro'),
  ('6238',2,'Branco','#ffffff','/img/p6238-04.jpg','6238-branco'),
  ('546',0,'Preto','#1d1d1d','/img/p546-01.jpg','546-preto'),
  ('546',1,'Azul','#2f6fd0','/img/p546-02.jpg','546-azul'),
  ('547',0,'Dourado','#c9a13b','/img/p547-01.jpg','547-dourado'),
  ('547',1,'Azul','#2f6fd0','/img/p547-02.jpg','547-azul'),
  ('547',2,'Preto','#1d1d1d','/img/p547-03.jpg','547-preto'),
  ('1300',0,'Preto','#1d1d1d','/img/p1300-01.jpg','1300-preto'),
  ('1300',1,'Azul','#2f6fd0','/img/p1300-02.jpg','1300-azul'),
  ('1540',0,'Preto','#1d1d1d','/img/p1540-01.jpg','1540-preto'),
  ('1540',1,'Branco','#ffffff','/img/p1540-02.jpg','1540-branco'),
  ('9971',0,'Branco','#ffffff','/img/p9971-01.jpg','9971-branco'),
  ('9971',1,'Rosa','#ec8fb0','/img/p9971-02.jpg','9971-rosa'),
  ('1474',0,'Preto','#1d1d1d','/img/p1474-01.jpg','1474-preto'),
  ('1474',1,'Branco','#ffffff','/img/p1474-02.jpg','1474-branco'),
  ('1474',2,'Amarelo','#e9df1c','/img/p1474-03.jpg','1474-amarelo'),
  ('1450',0,'Azul','#2f6fd0','/img/p1450-01.jpg','1450-azul'),
  ('1450',1,'Preto','#1d1d1d','/img/p1450-02.jpg','1450-preto'),
  ('1450',2,'Rosa','#ec8fb0','/img/p1450-03.jpg','1450-rosa'),
  ('1548',0,'Rosa','#ec8fb0','/img/p1548-01.jpg','1548-rosa'),
  ('1548',1,'Preto','#1d1d1d','/img/p1548-02.jpg','1548-preto'),
  ('1089',0,'Preto','#1d1d1d','/img/p1089-01.jpg','1089-preto'),
  ('1089',1,'Vermelho','#d42a2a','/img/p1089-02.jpg','1089-vermelho'),
  ('1512',0,'Preto','#1d1d1d','/img/p1512-01.jpg','1512-preto'),
  ('1512',1,'Branco','#ffffff','/img/p1512-02.jpg','1512-branco'),
  ('1512',2,'Amarelo','#e9df1c','/img/p1512-03.jpg','1512-amarelo'),
  ('9969',0,'Amarelo','#e9df1c','/img/p9969-01.jpg','9969-amarelo'),
  ('9969',1,'Azul','#2f6fd0','/img/p9969-02.jpg','9969-azul'),
  ('9969',2,'Vermelho','#d42a2a','/img/p9969-03.jpg','9969-vermelho'),
  ('1541',0,'Preto','#1d1d1d','/img/p1541-01.jpg','1541-preto'),
  ('1541',1,'Azul','#2f6fd0','/img/p1541-02.jpg','1541-azul'),
  ('7973',0,'Preto','#1d1d1d','/img/p7973-01.jpg','7973-preto'),
  ('7973',1,'Off White','#efe9dc','/img/p7973-02.jpg','7973-off-white'),
  ('7973',2,'Madeirado','#b07a45','/img/p7973-03.jpg','7973-madeirado'),
  ('8240',0,'Cinza e Madeirado','#8b8f93','/img/p8240-01.jpg','8240-cinza-e-madeirado'),
  ('8240',1,'Off White e Madeirado','#efe9dc','/img/p8240-02.jpg','8240-off-white-e-madeirado');
DELETE FROM cores_novas c USING "products" p, "product_variants" v
WHERE p."erp_code" = c.code AND v."product_id" = p."id" AND v."color_name" IS NOT NULL;
UPDATE "product_variants" v SET "color_name" = c.name, "color_hex" = c.hex, "image_url" = c.img, "updated_at" = now()
FROM cores_novas c JOIN "products" p ON p."erp_code" = c.code
WHERE c.pos = 0 AND v."product_id" = p."id" AND v."is_default" = true;
INSERT INTO "product_variants" ("id","product_id","sku","erp_code","color_name","color_hex","position","is_default","image_url","price_cents","price_source","price_updated_at","updated_at")
SELECT gen_random_uuid()::text, p."id", c.sku, p."erp_code", c.name, c.hex, c.pos, false, c.img, d."price_cents", d."price_source", d."price_updated_at", now()
FROM cores_novas c JOIN "products" p ON p."erp_code" = c.code
JOIN "product_variants" d ON d."product_id" = p."id" AND d."is_default" = true
WHERE c.pos > 0
ON CONFLICT ("sku") DO NOTHING;
UPDATE "product_images" i SET "variant_id" = v."id"
FROM cores_novas c JOIN "products" p ON p."erp_code" = c.code
JOIN "product_variants" v ON v."product_id" = p."id" AND v."color_name" = c.name
WHERE i."product_id" = p."id" AND i."url" = c.img;
DROP TABLE cores_novas;
