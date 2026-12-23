import { NextResponse } from "next/server";
import { catalog } from "@/modules/catalog";

export const dynamic = "force-static";

/** Só na loja pronta: preços e disponibilidade para o carrinho calcular no navegador. */
export async function GET() {
  const products = await catalog.listProducts();
  return NextResponse.json(products.map((p) => ({ ...p, description: null, highlights: [], specs: {}, shortDescription: "" })));
}
