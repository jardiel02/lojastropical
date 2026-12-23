import type { Metadata } from "next";
import { StoreCheckout } from "@/components/checkout/store-checkout";

export const metadata: Metadata = { title: "Pagamento", robots: { index: false } };

type Props = { params: Promise<{ id: string }> };

/**
 * Checkout da própria loja: o cliente paga sem sair do site (Pix ou cartão em até 12x).
 * O formulário é do Mercado Pago (dados do cartão não passam pela loja); valor e itens vêm
 * do pedido gravado no servidor.
 */
export default async function PaymentPage({ params }: Props) {
  const { id } = await params;
  return (
    <div className="wrap max-w-2xl py-10">
      <StoreCheckout orderId={id} />
    </div>
  );
}
