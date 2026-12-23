import type { Product } from "@lojas-tropical/shared";
import { STATIC_SITE } from "@/lib/static-site";
import { quoteCart, type CartQuote } from "./pricing";
import { MAX_QTY_PER_LINE, type CartLineInput } from "./schema";

/**
 * Calcula o carrinho. Com servidor, quem calcula é a API (o checkout nunca confia no navegador).
 * Na loja pronta não há pagamento: o cálculo é feito aqui, com os preços de /catalogo.json.
 */
export async function requestQuote(items: CartLineInput[], signal: AbortSignal): Promise<CartQuote> {
  if (STATIC_SITE) {
    // no-cache: confere com o servidor de arquivos se saiu uma versão mais nova
    const res = await fetch("/catalogo.json", { cache: "no-cache", signal });
    if (!res.ok) throw new Error(String(res.status));
    const bySlug = new Map(((await res.json()) as Product[]).map((p) => [p.slug, p]));
    return quoteCart(items, (slug) => bySlug.get(slug), MAX_QTY_PER_LINE);
  }
  const res = await fetch("/api/cart/quote", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ items }),
    signal,
  });
  if (!res.ok) throw new Error(String(res.status));
  return (await res.json()) as CartQuote;
}
