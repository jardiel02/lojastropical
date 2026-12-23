// Só leitura: últimos pedidos do site e seus eventos (para entender falhas do pagamento).
//   pnpm --filter @lojas-tropical/database exec tsx scripts/diagnostico-pedidos.ts
import "dotenv/config";
import pg from "pg";

const url = new URL(process.env.DATABASE_URL ?? "");
url.searchParams.delete("schema");
const client = new pg.Client({ connectionString: url.toString() });
await client.connect();
try {
  const { rows: orders } = await client.query(
    `select id, number, status, payment_status, total_cents, created_at from loja.orders order by created_at desc limit 5`,
  );
  console.log(`Pedidos (últimos ${orders.length}):`);
  for (const o of orders) {
    console.log(`- nº ${o.number} · ${o.status} · ${o.payment_status} · R$ ${(o.total_cents / 100).toFixed(2)} · ${o.created_at.toISOString()}`);
    const { rows: evs } = await client.query(`select type, payload, created_at from loja.order_events where order_id = $1 order by created_at`, [o.id]);
    for (const ev of evs) console.log(`    ${ev.created_at.toISOString()} ${ev.type} ${ev.type.includes("failed") ? JSON.stringify(ev.payload) : ""}`);
  }
  const { rows: c } = await client.query(`select count(*)::int as n from loja.customers`);
  console.log(`Clientes na tabela da loja: ${c[0].n}`);
} finally {
  await client.end();
}
