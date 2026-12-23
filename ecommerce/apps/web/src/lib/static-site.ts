/**
 * Loja pronta (sem servidor): só arquivos, para GitHub Pages, Cloudflare Pages etc.
 * Compra só pelo WhatsApp; o checkout próprio precisa do servidor. Ver `pnpm build:static`.
 */
export const STATIC_SITE = process.env.NEXT_PUBLIC_STATIC_SITE === "true";
