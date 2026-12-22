/**
 * Chave PÚBLICA do Mercado Pago (Public Key, pode ir para o navegador). Com ela o carrinho
 * usa o checkout da própria loja; sem ela, continua no Checkout Pro.
 */
export const mpPublicKey = (process.env.NEXT_PUBLIC_MP_PUBLIC_KEY ?? "").trim();
