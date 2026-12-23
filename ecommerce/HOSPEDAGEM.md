# Onde a loja fica no ar

O mesmo código gera duas lojas:

| | Loja pronta (WhatsApp) | Loja com servidor (checkout) |
| --- | --- | --- |
| Comando | `pnpm build:static` (gera `apps/web/out`) | `pnpm build` |
| Onde | Cloudflare Pages, projeto `lojastropical` | Netlify |
| Preço e estoque | gravados nas páginas a cada publicação, de hora em hora | lidos do banco na hora |
| Carrinho | calculado no navegador com `/catalogo.json` | `POST /api/cart/quote` |
| Pagamento online | não tem | Mercado Pago |

- Arquivos `*.static.ts(x)` só existem na loja pronta e `*.server.ts(x)` só na loja com servidor (`pageExtensions` em `next.config.ts`).
- Publicação: workflow **E-commerce (publicar loja no Cloudflare)**, depois de cada atualização de estoque, a cada mudança no `main` ou à mão. Precisa do segredo `CLOUDFLARE_API_TOKEN` (permissão Account > Cloudflare Pages > Edit).
- Para testar aqui: `pnpm build:static`, `npx wrangler pages dev apps/web/out` e `E2E_STATIC_URL=http://localhost:8788 pnpm test:e2e`.
- A Netlify cobra 15 créditos por publicação do `main`: enquanto ela não for a hospedagem principal, use `[skip netlify]` na mensagem do commit.
