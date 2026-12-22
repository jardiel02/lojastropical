import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "./generated/prisma/client";

export * from "./generated/prisma/client";

/** Um único cliente por processo (evita esgotar conexões no modo dev do Next.js). */
const globalForPrisma = globalThis as unknown as { prisma?: PrismaClient };

/**
 * O esquema do PostgreSQL vem do próprio endereço (?schema=loja), como no Prisma Migrate.
 * No Supabase as tabelas ficam no esquema "loja", fora da API pública (que só expõe "public").
 */
export function createPrismaClient(connectionString = process.env.DATABASE_URL): PrismaClient {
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
  const schema = parsed.searchParams.get("schema") ?? undefined;
  return new PrismaClient({ adapter: new PrismaPg({ connectionString }, schema ? { schema } : undefined) });
}

export function getPrisma(): PrismaClient {
  globalForPrisma.prisma ??= createPrismaClient();
  return globalForPrisma.prisma;
}
export { loadCatalogFromDatabase } from "./catalog";
