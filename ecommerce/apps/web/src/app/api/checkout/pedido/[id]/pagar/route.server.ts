import { NextResponse } from "next/server";
import { z } from "zod";
import { brickFormSchema } from "@/modules/payments/payment-body";
import { bearer, checkoutResponse, noLogin, readJson } from "../../../respond";

export const runtime = "nodejs";

const bodySchema = z.object({ form: brickFormSchema, idempotencyKey: z.uuid() });

/** Checkout da loja, passo 3: paga o pedido com o que o formulário do Mercado Pago devolveu. */
export async function POST(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const token = bearer(request);
  if (!token) return noLogin();
  const { id } = await params;
  if (!/^[\w-]{8,64}$/.test(id)) return NextResponse.json({ error: "Pedido não encontrado." }, { status: 404 });
  const parsed = bodySchema.safeParse(await readJson(request));
  if (!parsed.success) return NextResponse.json({ error: "Dados do pagamento incompletos. Confira e tente de novo.", code: "formulario" }, { status: 422 });
  return checkoutResponse(async () => {
    const { payOrder } = await import("@/modules/payments/transparent");
    return payOrder({ accessToken: token, orderId: id, ...parsed.data });
  });
}
