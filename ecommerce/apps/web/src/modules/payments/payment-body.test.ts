import { describe, expect, it } from "vitest";
import { brickFormSchema, buildPaymentBody, PaymentFormError, rejectionMessage } from "./payment-body";

const base = {
  orderId: "ckorder123",
  orderNumber: 42,
  totalCents: 129_990,
  customer: { email: "cliente@example.com", name: "Maria da Silva Souza", cpf: "123.456.789-09" },
  appUrl: "https://lojastropical.netlify.app",
  now: new Date("2026-12-22T20:00:00.000Z"),
};

describe("buildPaymentBody", () => {
  it("cartão: usa o valor do pedido, o token e as parcelas", () => {
    const body = buildPaymentBody({
      ...base,
      form: brickFormSchema.parse({ payment_method_id: "master", token: "tok_abcdefghij", issuer_id: "24", installments: 12, payer: { email: "outro@example.com" } }),
    });
    expect(body).toMatchObject({
      transaction_amount: 1299.9,
      payment_method_id: "master",
      token: "tok_abcdefghij",
      installments: 12,
      issuer_id: 24,
      external_reference: "ckorder123",
      notification_url: "https://lojastropical.netlify.app/api/webhooks/mercadopago?source_news=webhooks",
      payer: { email: "cliente@example.com", first_name: "Maria", last_name: "da Silva Souza", identification: { type: "CPF", number: "12345678909" } },
    });
  });

  it("Pix: sem token, com prazo de 30 minutos", () => {
    const body = buildPaymentBody({ ...base, form: brickFormSchema.parse({ payment_method_id: "pix" }) });
    expect(body).not.toHaveProperty("token");
    expect(body).not.toHaveProperty("installments");
    expect((body as { date_of_expiration?: string }).date_of_expiration).toBe("2026-12-22T20:30:00.000-00:00");
  });

  it("cartão sem token é recusado", () => {
    expect(() => buildPaymentBody({ ...base, form: brickFormSchema.parse({ payment_method_id: "visa" }) })).toThrow(PaymentFormError);
  });

  it("não manda aviso para endereço local", () => {
    const body = buildPaymentBody({ ...base, appUrl: "http://localhost:3000", form: brickFormSchema.parse({ payment_method_id: "pix" }) });
    expect(body).not.toHaveProperty("notification_url");
  });

  it("parcelas acima de 12 não passam na validação", () => {
    expect(brickFormSchema.safeParse({ payment_method_id: "visa", token: "tok_abcdefghij", installments: 18 }).success).toBe(false);
  });
});

describe("rejectionMessage", () => {
  it("explica falta de limite", () => {
    expect(rejectionMessage("cc_rejected_insufficient_amount")).toMatch(/limite/);
  });
  it("tem mensagem padrão", () => {
    expect(rejectionMessage(undefined)).toMatch(/não foi aprovado/);
  });
  it("em teste usa o e-mail do comprador de teste no lugar do cadastro", () => {
    const body = buildPaymentBody({ ...base, testPayerEmail: "test_user_1@testuser.com", form: brickFormSchema.parse({ payment_method_id: "pix" }) });
    expect(body.payer.email).toBe("test_user_1@testuser.com");
  });
});
