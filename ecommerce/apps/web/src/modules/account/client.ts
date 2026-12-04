"use client";
import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { SUPABASE_KEY, SUPABASE_URL } from "./config";

export { SUPABASE_URL, SUPABASE_KEY, accountsEnabled, type Customer } from "./config";

let client: SupabaseClient | null = null;
const RECOVERY_KEY = "lt-nova-senha";

/**
 * Link de "esqueci minha senha" (#...type=recovery). Se o Supabase mandar o cliente para outra
 * página (ex.: a inicial, quando o endereço de volta não está liberado no painel), leva para
 * /conta antes de o Supabase ler e apagar o #. A marca na sessão garante a tela de nova senha
 * mesmo que o evento PASSWORD_RECOVERY chegue antes de a tela estar pronta.
 */
function captureRecoveryLink() {
  if (typeof window === "undefined" || !/(^|&)type=recovery(&|$)/.test(window.location.hash.slice(1))) return;
  try {
    sessionStorage.setItem(RECOVERY_KEY, "1");
  } catch {}
  if (window.location.pathname !== "/conta") window.location.replace(`/conta${window.location.hash}`);
}

export function recoveryPending(): boolean {
  try {
    return sessionStorage.getItem(RECOVERY_KEY) === "1";
  } catch {
    return false;
  }
}

export function clearRecoveryPending() {
  try {
    sessionStorage.removeItem(RECOVERY_KEY);
  } catch {}
}

export function supabase(): SupabaseClient {
  if (!client) captureRecoveryLink();
  client ??= createClient(SUPABASE_URL, SUPABASE_KEY, {
    auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: true, flowType: "implicit" },
  });
  return client;
}

/** Para onde os links dos e-mails (confirmação, nova senha) trazem o cliente. */
export const accountReturnUrl = () => `${window.location.origin}/conta`;
