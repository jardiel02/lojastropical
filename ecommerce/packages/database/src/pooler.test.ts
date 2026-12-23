import { describe, expect, it } from "vitest";
import { toTransactionPooler } from "./index";

describe("toTransactionPooler", () => {
  it("troca a porta 5432 do pooler do Supabase pela 6543, sem mexer no resto", () => {
    expect(toTransactionPooler("postgresql://postgres.ref:s%26nha@aws-0-sa-east-1.pooler.supabase.com:5432/postgres?schema=loja")).toBe(
      "postgresql://postgres.ref:s%26nha@aws-0-sa-east-1.pooler.supabase.com:6543/postgres?schema=loja",
    );
  });

  it("vale também quando o endereço não traz a porta", () => {
    expect(new URL(toTransactionPooler("postgresql://u:p@x.pooler.supabase.com/postgres")).port).toBe("6543");
  });

  it("não mexe em outros bancos nem em quem já usa a 6543", () => {
    for (const url of ["postgresql://u:p@localhost:5432/loja", "postgresql://u:p@x.pooler.supabase.com:6543/postgres"]) {
      expect(toTransactionPooler(url)).toBe(url);
    }
  });
});
