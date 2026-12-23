import { NextResponse } from "next/server";
import { bearer, checkoutResponse, noLogin } from "../../respond";

export const runtime = "nodejs";

/** Checkout da loja, passo 2: valor e itens do pedido para montar a página de pagamento. */
export async function GET(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const token = bearer(request);
  if (!token) return noLogin();
  const { id } = await params;
  if (!/^[\w-]{8,64}$/.test(id)) return NextResponse.json({ error: "Pedido não encontrado." }, { status: 404 });
  return checkoutResponse(async () => {
    const { orderForPayment } = await import("@/modules/payments/transparent");
    return orderForPayment(token, id);
  });
}
