import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "./generated/prisma/client";

export * from "./generated/prisma/client";

/** Um único cliente por processo da loja (evita esgotar conexões no modo dev do Next.js). */
const globalForPrisma = globalThis as unknown as { prisma?: PrismaClient };

/**
 * O esquema do PostgreSQL vem do próprio endereço (?schema=loja), como no Prisma Migrate.
 * No Supabase as tabelas ficam no esquema "loja", fora da API pública (que só expõe "public").
 */
export function createPrismaClient(
  connectionString = process.env.DATABASE_URL,
  { serverless = false }: { serverless?: boolean } = {},
): PrismaClient {
  // Tolera o valor colado com espaços ou aspas no painel da hospedagem
  connectionString = connectionString?.trim().replace(/^(["'])(.*)\1$/, "$2");
  if (!connectionString) throw new Error("DATABASE_URL não configurada");
  let parsed: URL;
  try {
    parsed = new URL(connectionString);
  } catch {
    // Nunca repete o valor (tem a senha do banco)
    throw new Error(`DATABASE_URL inválida: precisa começar com postgresql:// (começa com "${connectionString.slice(0, 11).replace(/[^a-z:/]/gi, "?")}")`);
  }
  // Senha à parte (DATABASE_PASSWORD): assim o endereço fica sem segredo e a senha pode ter
  // qualquer caractere (é codificada aqui, sem o cliente precisar fazer percent-encoding).
  const password = process.env.DATABASE_PASSWORD?.trim();
  if (password && !parsed.password) {
    parsed.password = encodeURIComponent(password);
    connectionString = parsed.toString();
  }
  if (serverless) connectionString = toTransactionPooler(connectionString);
  const schema = parsed.searchParams.get("schema") ?? undefined;
  // Na loja publicada há várias cópias do servidor ao mesmo tempo: cada uma usa poucas conexões
  const pool = serverless ? { max: 3, idleTimeoutMillis: 5_000 } : {};
  return new PrismaClient({ adapter: new PrismaPg({ connectionString, ...pool }, schema ? { schema } : undefined) });
}

/**
 * Pooler do Supabase: a porta 5432 (modo "session") prende uma das 15 conexões do plano enquanto
 * o processo viver, e o servidor da Netlify congela processos sem fechá-las (EMAXCONNSESSION).
 * A 6543 (modo "transaction") devolve a conexão a cada consulta. Outros endereços ficam como estão.
 */
export function toTransactionPooler(connectionString: string): string {
  const url = new URL(connectionString);
  if (!url.hostname.endsWith(".pooler.supabase.com") || (url.port && url.port !== "5432")) return connectionString;
  url.port = "6543";
  return url.toString();
}

export function getPrisma(): PrismaClient {
  globalForPrisma.prisma ??= createPrismaClient(undefined, { serverless: true });
  return globalForPrisma.prisma;
}
export { loadCatalogFromDatabase } from "./catalog";
