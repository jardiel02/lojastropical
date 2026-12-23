import type { Product } from "@lojas-tropical/shared";

/** Menos dados no HTML: só o que a busca e os cartões usam (a galeria completa fica na página do produto). */
export const listingProducts = (products: Product[]): Product[] =>
  products.map((p) => {
    const specs: Record<string, string> = p.specs["Modelo"] ? { Modelo: p.specs["Modelo"] } : {};
    return { ...p, images: p.images.slice(0, 1), specs };
  });
