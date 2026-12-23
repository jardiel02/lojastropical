import "server-only";
import { getPrisma } from "@lojas-tropical/database";
import { MercadoPagoConfig, Payment } from "mercadopago";
import { customerFromAccessToken } from "@/modules/account/server";
import { CheckoutError } from "./checkout";
import { appUrl, mpAccessToken, onlinePaymentReady } from "./config";
import { buildPaymentBody, isPix, PaymentFormError, rejectionMessage, type BrickForm } from "./payment-body";
import { syncMercadoPagoPayment } from "./sync";

/** Pedido do cliente logado, pronto para a página de pagamento (só os campos que ela mostra). */
async function ownOrder(accessToken: string, orderId: string) {
  if (!onlinePaymentReady()) throw new CheckoutError(503, "indisponivel", "O pagamento pelo site ainda não está disponível. Envie o pedido pelo WhatsApp.");
  const signed = await customerFromAccessToken(accessToken);
  if (!signed) throw new CheckoutError(401, "login", "Entre na sua conta para pagar pelo site.");
  const order = await getPrisma().order.findUnique({
    where: { id: orderId },
    include: {
      customer: { select: { userId: true } },
      items: { select: { name: true, colorName: true, quantity: true, totalCents: true } },
      paymentIntents: { where: { provider: "MERCADO_PAGO" }, take: 1 },
    },
  });
  // Pedido de outra pessoa responde igual a pedido inexistente
  if (!order || order.customer.userId !== signed.userId) throw new CheckoutError(404, "pedido", "Pedido não encontrado.");
  return { order, signed };
}

export async function orderForPayment(accessToken: string, orderId: string) {
  const { order, signed } = await ownOrder(accessToken, orderId);
  return {
    id: order.id,
    number: order.number,
    totalCents: order.totalCents,
    paymentStatus: order.paymentStatus,
    paymentId: order.paymentIntents[0]?.providerPaymentId ?? null,
    items: order.items,
    payer: { email: signed.email, cpf: (signed.customer.cpf ?? "").replace(/\D/g, "") || null },
  };
}

/**
 * Cria o pagamento no Mercado Pago com o valor do pedido gravado no banco e já atualiza o
 * pedido com a resposta (o aviso do webhook confirma depois). Um pedido pago não é cobrado
 * de novo; a mesma chave (idempotencyKey) não cria dois pagamentos.
 */
export async function payOrder(input: { accessToken: string; orderId: string; form: BrickForm; idempotencyKey: string }) {
  const { order, signed } = await ownOrder(input.accessToken, input.orderId);
  if (order.paymentStatus === "PAID" || order.paymentStatus === "AUTHORIZED") {
    throw new CheckoutError(409, "pago", "Este pedido já está pago.");
  }

  let body;
  try {
    body = buildPaymentBody({
      orderId: order.id,
      orderNumber: order.number,
      totalCents: order.totalCents,
      form: input.form,
      customer: { email: signed.email, name: signed.customer.nome, cpf: signed.customer.cpf },
      appUrl: appUrl(),
      testPayerEmail: process.env.MP_TEST_PAYER_EMAIL,
    });
  } catch (error) {
    if (error instanceof PaymentFormError) throw new CheckoutError(422, "formulario", error.message);
    throw error;
  }

  const client = new MercadoPagoConfig({ accessToken: mpAccessToken(), options: { timeout: 15_000 } });
  let payment;
  try {
    payment = await new Payment(client).create({ body, requestOptions: { idempotencyKey: input.idempotencyKey } });
  } catch (error) {
    const e = error as { message?: string; status?: number; cause?: unknown };
    const detail = { status: e.status ?? null, message: String(e.message ?? "").slice(0, 300), cause: JSON.stringify(e.cause ?? null).slice(0, 600), pix: isPix(input.form) };
    console.error("Mercado Pago: falha ao criar o pagamento", { order: order.number, ...detail });
    await getPrisma().orderEvent.create({ data: { orderId: order.id, type: "mp_payment_failed", payload: detail } }).catch(() => {});
    throw new CheckoutError(502, "mercado-pago", "O Mercado Pago não respondeu agora. Nada foi cobrado. Tente de novo em instantes. (ref: mercado-pago)");
  }

  const paymentId = payment.id ? String(payment.id) : null;
  if (paymentId) {
    await syncMercadoPagoPayment(paymentId, "checkout").catch((error: unknown) => {
      console.error("Checkout da loja: falha ao registrar o pagamento", error instanceof Error ? error.message : error);
    });
  }
  return {
    paymentId,
    status: payment.status ?? "pending",
    statusDetail: payment.status_detail ?? null,
    message: payment.status === "rejected" ? rejectionMessage(payment.status_detail) : null,
  };
}
