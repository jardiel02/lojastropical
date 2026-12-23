import { NextResponse } from "next/server";
import { z } from "zod";
import { cartQuoteRequestSchema } from "@/modules/cart/schema";
import { bearer, checkoutResponse, noLogin, readJson } from "../respond";

export const runtime = "nodejs";

const bodySchema = cartQuoteRequestSchema.extend({ idempotencyKey: z.uuid() });

/** Checkout da loja, passo 1: cria o pedido com os preços do servidor e devolve o número dele. */
export async function POST(request: Request) {
  const token = bearer(request);
  if (!token) return noLogin();
  const parsed = bodySchema.safeParse(await readJson(request));
  if (!parsed.success) return NextResponse.json({ error: "Carrinho inválido." }, { status: 422 });
  return checkoutResponse(async () => {
    const { openOrder } = await import("@/modules/payments/checkout");
    const { order } = await openOrder({ accessToken: token, ...parsed.data }, "checkout-da-loja");
    return { order_id: order.id, order_number: order.number };
  });
}
