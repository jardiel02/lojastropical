import { NextResponse } from "next/server";

export const bearer = (request: Request) => request.headers.get("authorization")?.match(/^Bearer (.+)$/)?.[1] ?? null;

export const noLogin = () => NextResponse.json({ error: "Entre na sua conta para pagar pelo site.", code: "login" }, { status: 401 });

/** Roda a ação do checkout e transforma erros em JSON (sem dados do cliente nem URLs do banco). */
export async function checkoutResponse(action: () => Promise<unknown>) {
  try {
    const { CheckoutError } = await import("@/modules/payments/checkout");
    try {
      return NextResponse.json(await action(), { headers: { "Cache-Control": "no-store" } });
    } catch (error) {
      if (error instanceof CheckoutError) return NextResponse.json({ error: error.message, code: error.code }, { status: error.status });
      throw error;
    }
  } catch (error) {
    console.error("Checkout: erro inesperado", error);
    const e = error as { name?: string; code?: string; message?: string };
    const ref = [e.name, e.code, e.message?.replace(/postgres(ql)?:\/\/\S+/gi, "[url]").slice(0, 90)].filter(Boolean).join(" · ") || "desconhecido";
    return NextResponse.json({ error: `Não foi possível continuar o pagamento agora. Tente de novo em instantes. (ref: ${ref})`, code: "erro" }, { status: 500 });
  }
}

export async function readJson(request: Request): Promise<unknown> {
  try {
    return await request.json();
  } catch {
    return null;
  }
}
