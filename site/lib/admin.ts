import "server-only";
import crypto from "node:crypto";
import { cookies } from "next/headers";
import { demoLocalSemBanco, integracoes } from "./config";

export const COOKIE_ADMIN = "d015_admin";

export const tokenAdmin = () =>
  crypto.createHmac("sha256", integracoes.adminSegredo ?? "sem-segredo").update("admin-v1").digest("hex");

/** Sem ADMIN_SENHA, o painel só abre para a demonstração local sem banco. */
export async function adminLiberado(): Promise<boolean> {
  if (!integracoes.adminSenha) return demoLocalSemBanco();
  const c = (await cookies()).get(COOKIE_ADMIN)?.value;
  if (!c) return false;
  const esperado = tokenAdmin();
  return c.length === esperado.length && crypto.timingSafeEqual(Buffer.from(c), Buffer.from(esperado));
}

export function senhaConfere(senha: string) {
  const s = integracoes.adminSenha;
  if (!s) return false;
  const a = crypto.createHash("sha256").update(senha).digest();
  const b = crypto.createHash("sha256").update(s).digest();
  return crypto.timingSafeEqual(a, b);
}
