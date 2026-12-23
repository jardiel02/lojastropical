"use client";
import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { CheckCircle2, Lock, MessageCircle } from "lucide-react";
import { initMercadoPago, Payment, StatusScreen } from "@mercadopago/sdk-react";
import { cents, formatBRL } from "@lojas-tropical/shared";
import { ClearCartOnPaid } from "@/components/cart/clear-cart-on-paid";
import { Button } from "@/components/ui/button";
import { wa } from "@/lib/site";
import { supabase } from "@/modules/account/client";
import { mpPublicKey } from "@/modules/payments/public-config";

type Order = {
  id: string;
  number: number;
  totalCents: number;
  paymentStatus: string;
  paymentId: string | null;
  items: { name: string; colorName: string | null; quantity: number; totalCents: number }[];
  payer: { email: string; cpf: string | null };
};
type PayResult = { paymentId: string | null; status: string; statusDetail: string | null; message: string | null };
type Problem = { code: string; message: string };

let mpStarted = false;
function startMercadoPago() {
  if (mpStarted || !mpPublicKey) return;
  initMercadoPago(mpPublicKey, { locale: "pt-BR" });
  mpStarted = true;
}

async function token() {
  const { data } = await supabase().auth.getSession();
  return data.session?.access_token ?? null;
}

async function call<T>(url: string, init?: RequestInit): Promise<T> {
  const t = await token();
  if (!t) throw { code: "login", message: "Entre na sua conta para pagar pelo site." } satisfies Problem;
  const res = await fetch(url, { ...init, headers: { "Content-Type": "application/json", Authorization: `Bearer ${t}`, ...init?.headers } });
  const body = (await res.json().catch(() => ({}))) as T & { error?: string; code?: string };
  if (!res.ok) throw { code: body.code ?? "erro", message: body.error ?? `Não foi possível continuar agora. (HTTP ${res.status})` } satisfies Problem;
  return body;
}

/** Cores da loja no formulário do Mercado Pago. */
const brickStyle = {
  theme: "default" as const,
  customVariables: { baseColor: "#d8121b", baseColorFirstVariant: "#c3101a", baseColorSecondVariant: "#9c0a10", borderRadiusMedium: "12px", borderRadiusLarge: "14px" },
};

export function StoreCheckout({ orderId }: { orderId: string }) {
  const [order, setOrder] = useState<Order | null>(null);
  const [problem, setProblem] = useState<Problem | null>(null);
  const [result, setResult] = useState<PayResult | null>(null);
  const [attempt, setAttempt] = useState(0);
  const payKey = useRef<string>(crypto.randomUUID());

  const load = useCallback(async () => {
    try {
      const o = await call<Order>(`/api/checkout/pedido/${encodeURIComponent(orderId)}`, { cache: "no-store" });
      setOrder(o);
      return o;
    } catch (p) {
      setProblem(p as Problem);
      return null;
    }
  }, [orderId]);

  useEffect(() => {
    startMercadoPago();
    void Promise.resolve().then(load);
  }, [load]);

  // Pix (ou cartão em análise): confere sozinho até o pedido ficar pago
  const waiting = order?.paymentStatus === "PENDING" && Boolean(result?.paymentId ?? order?.paymentId);
  useEffect(() => {
    if (!waiting) return;
    const t = setInterval(() => void load(), 6000);
    return () => clearInterval(t);
  }, [waiting, load]);

  const onSubmit = useCallback(
    async ({ formData }: { formData: unknown }) => {
      setProblem(null);
      try {
        const r = await call<PayResult>(`/api/checkout/pedido/${encodeURIComponent(orderId)}/pagar`, {
          method: "POST",
          body: JSON.stringify({ form: formData, idempotencyKey: payKey.current }),
        });
        setResult(r);
        if (r.status === "rejected") {
          // Nova tentativa: nova chave e formulário limpo
          payKey.current = crypto.randomUUID();
          setAttempt((n) => n + 1);
        }
        await load();
      } catch (p) {
        setProblem(p as Problem);
        throw p; // o formulário volta a ficar disponível
      }
    },
    [orderId, load],
  );

  if (!mpPublicKey) {
    return <p className="rounded-lg bg-chip p-4">O pagamento pelo site ainda não está disponível. Envie o pedido pelo WhatsApp.</p>;
  }
  if (problem && !order) return <ProblemBox problem={problem} />;
  if (!order) return <p className="py-16 text-center text-muted-foreground">Carregando seu pedido…</p>;

  const help = wa(`Olá! Quero falar sobre o meu pedido nº ${order.number} do site.`);

  if (order.paymentStatus === "PAID" || order.paymentStatus === "AUTHORIZED") {
    return (
      <div className="grid justify-items-center gap-4 py-10 text-center">
        <ClearCartOnPaid />
        <CheckCircle2 aria-hidden className="size-14 text-[#0b7a3e]" />
        <h1 className="text-2xl">Pagamento aprovado!</h1>
        <p className="text-muted-foreground">
          Pedido nº <strong className="text-foreground">{order.number}</strong>, total de {formatBRL(cents(order.totalCents))}. A loja confere o estoque e fala
          com você no WhatsApp para combinar a entrega.
        </p>
        <Button asChild variant="outline">
          <Link href="/">Voltar para a loja</Link>
        </Button>
      </div>
    );
  }

  const paymentId = result?.paymentId ?? (order.paymentStatus === "PENDING" ? order.paymentId : null);
  const rejected = result?.status === "rejected" || order.paymentStatus === "FAILED";

  return (
    <div className="grid gap-5">
      <header className="grid gap-1">
        <h1 className="text-2xl">Pagamento do pedido nº {order.number}</h1>
        <p className="m-0 flex items-center gap-1.5 text-sm text-muted-foreground">
          <Lock aria-hidden className="size-4" /> Pagamento seguro processado pelo Mercado Pago. Os dados do cartão não passam pela loja.
        </p>
      </header>

      <section aria-label="Resumo do pedido" className="rounded-xl border border-line p-4">
        <ul className="m-0 grid list-none gap-1.5 p-0 text-sm">
          {order.items.map((i, n) => (
            <li key={n} className="flex justify-between gap-3">
              <span>
                {i.quantity}× {i.name}
                {i.colorName ? ` (${i.colorName})` : ""}
              </span>
              <span className="tabular-nums">{formatBRL(cents(i.totalCents))}</span>
            </li>
          ))}
        </ul>
        <dl className="mt-3 flex items-baseline justify-between border-t border-line pt-3">
          <dt className="font-bold">Total</dt>
          <dd className="font-display text-xl font-bold text-price tabular-nums">{formatBRL(cents(order.totalCents))}</dd>
        </dl>
      </section>

      {problem && <ProblemBox problem={problem} />}

      {paymentId && !rejected ? (
        <section aria-label="Situação do pagamento" className="grid gap-3">
          <StatusScreen
            key={paymentId}
            initialization={{ paymentId }}
            locale="pt-BR"
            customization={{ visual: { style: brickStyle, hideStatusDetails: false } }}
          />
          <p className="m-0 text-center text-sm text-muted-foreground">
            Se você escolheu Pix, pague o código no app do seu banco. Esta página muda sozinha quando o pagamento for confirmado.
          </p>
        </section>
      ) : (
        <section aria-label="Forma de pagamento" className="grid gap-3">
          {rejected && (
            <p role="alert" className="m-0 rounded-lg bg-chip p-3 text-sm">
              {result?.message ?? "O pagamento não foi aprovado. Tente outro cartão ou pague com Pix."}
            </p>
          )}
          <Payment
            key={`${order.id}-${attempt}`}
            initialization={{ amount: order.totalCents / 100, payer: { email: order.payer.email } }}
            customization={{
              paymentMethods: { creditCard: "all", bankTransfer: ["pix"], maxInstallments: 12 },
              visual: { style: brickStyle },
            }}
            locale="pt-BR"
            onSubmit={onSubmit}
            onError={(e) => console.error("Payment Brick", e)}
          />
        </section>
      )}

      <p className="m-0 text-center text-sm">
        <a className="inline-flex items-center gap-1.5 font-bold text-brand-text underline" href={help} target="_blank" rel="noopener">
          <MessageCircle aria-hidden className="size-4" /> Dúvidas? Fale com a loja no WhatsApp
        </a>
      </p>
    </div>
  );
}

function ProblemBox({ problem }: { problem: Problem }) {
  return (
    <p role="alert" className="m-0 rounded-lg bg-chip p-3 text-sm">
      {problem.message}{" "}
      {(problem.code === "login" || problem.code === "cadastro") && (
        <Link className="font-bold text-brand-text underline" href={problem.code === "login" ? "/conta" : "/conta?secao=endereco"}>
          {problem.code === "login" ? "Entrar ou criar conta" : "Completar cadastro"}
        </Link>
      )}
    </p>
  );
}
