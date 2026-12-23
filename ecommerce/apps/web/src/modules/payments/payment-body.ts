import { z } from "zod";
import { isPublicHttpsUrl } from "./preference";

/**
 * Checkout da própria loja (Checkout Transparente com o Payment Brick): o formulário do
 * Mercado Pago roda na nossa página e devolve só um token do cartão (ou a escolha do Pix).
 * O servidor monta o pagamento com o VALOR DO PEDIDO no banco, nunca com o que veio do
 * navegador.
 */

const digits = (s: string) => s.replace(/\D/g, "");

/** O que o Payment Brick manda no onSubmit (formData), só os campos que usamos. */
export const brickFormSchema = z.object({
  payment_method_id: z.string().min(2).max(40),
  token: z.string().min(10).max(200).optional(),
  issuer_id: z.union([z.string(), z.number()]).optional(),
  installments: z.coerce.number().int().min(1).max(12).optional(),
  payer: z
    .object({
      email: z.email().optional(),
      identification: z.object({ type: z.string().max(10), number: z.string().max(20) }).optional(),
    })
    .optional(),
});
export type BrickForm = z.infer<typeof brickFormSchema>;

export type PaymentBodyInput = {
  orderId: string;
  orderNumber: number;
  totalCents: number;
  form: BrickForm;
  /** Cadastro do cliente: vale mais que o digitado no formulário. */
  customer: { email: string; name: string | null; cpf: string | null };
  appUrl: string;
  /**
   * Só em teste (MP_TEST_PAYER_EMAIL): com credenciais de teste o Mercado Pago recusa pagador real
   * ("Unauthorized use of live credentials"); o pagador precisa ser um usuário de teste.
   */
  testPayerEmail?: string;
  /** Agora (para o prazo do Pix). */
  now?: Date;
};

export const PIX_MINUTES = 30;

export class PaymentFormError extends Error {}

export function isPix(form: BrickForm) {
  return form.payment_method_id === "pix";
}

/** Corpo do POST /v1/payments. */
export function buildPaymentBody(input: PaymentBodyInput) {
  const { form, customer } = input;
  const pix = isPix(input.form);
  if (!pix && !form.token) throw new PaymentFormError("Dados do cartão incompletos.");

  const [firstName, ...rest] = (customer.name ?? "").trim().split(/\s+/);
  const cpf = digits(customer.cpf ?? "") || digits(form.payer?.identification?.number ?? "");
  const payer = {
    email: input.testPayerEmail?.trim() || customer.email || form.payer?.email || "",
    ...(firstName ? { first_name: firstName } : {}),
    ...(rest.length ? { last_name: rest.join(" ") } : {}),
    ...(cpf ? { identification: { type: "CPF", number: cpf } } : {}),
  };
  if (!payer.email) throw new PaymentFormError("Falta o e-mail do pagador.");

  const now = input.now ?? new Date();
  return {
    transaction_amount: input.totalCents / 100,
    description: `Pedido ${input.orderNumber} - Lojas Tropical`,
    payment_method_id: form.payment_method_id,
    external_reference: input.orderId,
    statement_descriptor: "LOJAS TROPICAL",
    payer,
    metadata: { order_number: input.orderNumber },
    ...(isPublicHttpsUrl(input.appUrl) ? { notification_url: `${input.appUrl}/api/webhooks/mercadopago?source_news=webhooks` } : {}),
    ...(pix
      ? { date_of_expiration: new Date(now.getTime() + PIX_MINUTES * 60_000).toISOString().replace("Z", "-00:00") }
      : {
          token: form.token,
          installments: form.installments ?? 1,
          ...(form.issuer_id ? { issuer_id: Number(form.issuer_id) } : {}),
        }),
  };
}

/** Mensagens curtas para os motivos de recusa mais comuns do cartão. */
export function rejectionMessage(statusDetail: string | null | undefined): string {
  switch (statusDetail) {
    case "cc_rejected_insufficient_amount":
      return "O cartão não tem limite para esse valor. Tente outro cartão ou pague com Pix.";
    case "cc_rejected_bad_filled_security_code":
      return "O código de segurança (CVV) está errado. Confira e tente de novo.";
    case "cc_rejected_bad_filled_date":
      return "A validade do cartão está errada. Confira e tente de novo.";
    case "cc_rejected_bad_filled_card_number":
    case "cc_rejected_bad_filled_other":
      return "Algum dado do cartão está errado. Confira e tente de novo.";
    case "cc_rejected_call_for_authorize":
      return "O banco pediu para você autorizar a compra. Ligue para o banco do cartão e tente de novo.";
    case "cc_rejected_card_disabled":
      return "O cartão está bloqueado. Fale com o banco ou use outro cartão.";
    case "cc_rejected_duplicated_payment":
      return "Esse pagamento já foi feito. Confira seus pedidos antes de tentar de novo.";
    case "cc_rejected_high_risk":
    case "cc_rejected_blacklist":
      return "O pagamento foi recusado pela análise de segurança. Tente pagar com Pix.";
    default:
      return "O pagamento não foi aprovado. Tente outro cartão ou pague com Pix.";
  }
}
