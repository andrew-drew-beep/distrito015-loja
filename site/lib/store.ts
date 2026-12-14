import "server-only";
import crypto from "node:crypto";
import { cookies } from "next/headers";
import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { integracoes, loja } from "./config";
import type { Pedido, StatusPedido } from "./tipos";

// Persistência: Supabase quando configurado.
// Sem Supabase (só modo demo): cada pedido vai num cookie assinado do próprio navegador + memória do processo.
// Na Vercel cada rota pode rodar numa instância diferente; o cookie mantém o pedido entre elas.

let sb: SupabaseClient | null = null;
function supabase() {
  const { supabaseUrl, supabaseSecretKey } = integracoes;
  if (!supabaseUrl && !supabaseSecretKey) return null;
  if (!supabaseUrl || !supabaseSecretKey) throw new Error("Informe a URL e a chave de servidor do Supabase.");
  sb ??= createClient(supabaseUrl, supabaseSecretKey, {
    auth: { persistSession: false },
  });
  return sb;
}

export type PedidoAviseMe = { slug: string; cor: string; tamanho: string; email: string | null; whatsapp: string | null; em: string };
type Mem = {
  pedidos: Map<string, Pedido>;
  lista: { email: string; whatsapp: string | null; drop: string; em: string }[];
  aviseMe: PedidoAviseMe[];
};
const g = globalThis as unknown as { __d015?: Mem };
const mem: Mem = (g.__d015 ??= { pedidos: new Map(), lista: [], aviseMe: [] });
mem.aviseMe ??= [];

export const persistenciaReal = () => supabase() !== null;

// ---------- cookie assinado (modo demo) ----------
const PREFIXO = "d015_p_";
const segredoDemo = () => integracoes.adminSegredo ?? "distrito015-demo";
const b64 = (s: string) => Buffer.from(s).toString("base64url");
const assinar = (dados: string) => crypto.createHmac("sha256", segredoDemo()).update(dados).digest("base64url").slice(0, 22);

function empacotar(p: Pedido): string {
  // QR em imagem fica fora do cookie (limite de ~4 KB); o código copia-e-cola continua.
  const leve: Pedido = p.pagamento.pix ? { ...p, pagamento: { ...p.pagamento, pix: { ...p.pagamento.pix, qrCodeBase64: null } } } : p;
  const d = b64(JSON.stringify(leve));
  return `${d}.${assinar(d)}`;
}
function desempacotar(v: string | undefined): Pedido | null {
  if (!v) return null;
  const [d, sig] = v.split(".");
  if (!d || !sig || assinar(d) !== sig) return null;
  try {
    return JSON.parse(Buffer.from(d, "base64url").toString()) as Pedido;
  } catch {
    return null;
  }
}
async function gravarCookie(p: Pedido) {
  const valor = empacotar(p);
  if (valor.length > 3800) return; // acima do limite do navegador: fica só na memória
  try {
    (await cookies()).set(PREFIXO + p.id, valor, {
      httpOnly: true,
      sameSite: "lax",
      secure: true,
      path: "/",
      maxAge: 60 * 60 * 24 * 7,
    });
  } catch {
    /* componente de servidor não grava cookie; a memória cobre */
  }
}
async function lerCookies(): Promise<Pedido[]> {
  try {
    return (await cookies())
      .getAll()
      .filter((c) => c.name.startsWith(PREFIXO))
      .map((c) => desempacotar(c.value))
      .filter((p): p is Pedido => p !== null);
  } catch {
    return [];
  }
}

export async function salvarPedido(p: Pedido): Promise<void> {
  const db = supabase();
  if (!db) {
    if (loja.modo === "producao") throw new Error("Banco não configurado (SUPABASE_URL / SUPABASE_SECRET_KEY).");
    mem.pedidos.set(p.id, structuredClone(p));
    await gravarCookie(p);
    return;
  }
  const { error } = await db.from("pedidos").upsert({
    id: p.id,
    status: p.status,
    email: p.cliente.email,
    total_centavos: p.totalCentavos,
    mp_payment_id: p.pagamento.mpPaymentId ?? null,
    criado_em: p.criadoEm,
    atualizado_em: p.atualizadoEm,
    dados: p,
  });
  if (error) throw new Error(`Supabase: ${error.message}`);
}

export async function buscarPedido(id: string): Promise<Pedido | null> {
  const db = supabase();
  if (!db) {
    const doCookie = (await lerCookies()).find((p) => p.id === id);
    const daMemoria = mem.pedidos.get(id);
    const maisNovo = [doCookie, daMemoria]
      .filter((p): p is Pedido => Boolean(p))
      .sort((a, b) => b.atualizadoEm.localeCompare(a.atualizadoEm))[0];
    return maisNovo ? structuredClone(maisNovo) : null;
  }
  const { data, error } = await db.from("pedidos").select("dados").eq("id", id).maybeSingle();
  if (error) throw new Error(`Supabase: ${error.message}`);
  return (data?.dados as Pedido) ?? null;
}

export async function listarPedidos(status?: StatusPedido): Promise<Pedido[]> {
  const db = supabase();
  if (!db) {
    const todos = new Map<string, Pedido>();
    for (const p of [...mem.pedidos.values(), ...(await lerCookies())]) {
      const atual = todos.get(p.id);
      if (!atual || p.atualizadoEm > atual.atualizadoEm) todos.set(p.id, p);
    }
    return [...todos.values()]
      .filter((p) => !status || p.status === status)
      .sort((a, b) => b.criadoEm.localeCompare(a.criadoEm));
  }
  let q = db.from("pedidos").select("dados").order("criado_em", { ascending: false }).limit(200);
  if (status) q = q.eq("status", status);
  const { data, error } = await q;
  if (error) throw new Error(`Supabase: ${error.message}`);
  return (data ?? []).map((r) => r.dados as Pedido);
}

export async function atualizarPedido(
  id: string,
  mudar: (p: Pedido) => Pedido | void
): Promise<Pedido | null> {
  const atual = await buscarPedido(id);
  if (!atual) return null;
  const novo = (mudar(atual) as Pedido | undefined) ?? atual;
  novo.atualizadoEm = new Date().toISOString();
  await salvarPedido(novo);
  return novo;
}

export function mudarStatus(p: Pedido, status: StatusPedido, nota?: string) {
  if (p.status === status) return;
  p.status = status;
  p.historico.push({ em: new Date().toISOString(), status, ...(nota ? { nota } : {}) });
}

export async function entrarNaLista(email: string, whatsapp: string | null, drop: string) {
  const db = supabase();
  const em = new Date().toISOString();
  if (!db) {
    if (!mem.lista.some((l) => l.email === email && l.drop === drop)) mem.lista.push({ email, whatsapp, drop, em });
    return;
  }
  const { error } = await db
    .from("lista_espera")
    .upsert({ email, whatsapp, drop, criado_em: em }, { onConflict: "email,drop" });
  if (error) throw new Error(`Supabase: ${error.message}`);
}

export async function contarLista(drop: string): Promise<number> {
  const db = supabase();
  if (!db) return mem.lista.filter((l) => l.drop === drop).length;
  const { count } = await db.from("lista_espera").select("*", { count: "exact", head: true }).eq("drop", drop);
  return count ?? 0;
}

// ---------- avise-me (tamanho esgotado) ----------
export async function registrarAviseMe(a: Omit<PedidoAviseMe, "em">) {
  const db = supabase();
  const em = new Date().toISOString();
  const contato = a.email ?? a.whatsapp ?? "";
  if (!db) {
    const igual = (x: PedidoAviseMe) =>
      x.slug === a.slug && x.cor === a.cor && x.tamanho === a.tamanho && (x.email ?? x.whatsapp) === contato;
    if (!mem.aviseMe.some(igual)) mem.aviseMe.push({ ...a, em });
    return;
  }
  const { error } = await db
    .from("avise_me")
    .upsert({ ...a, contato, criado_em: em }, { onConflict: "slug,cor,tamanho,contato" });
  if (error) throw new Error(`Supabase: ${error.message}`);
}

/** Demanda por peça/cor/tamanho, para o painel. */
export async function demandaAviseMe(): Promise<{ slug: string; cor: string; tamanho: string; total: number; ultimo: string }[]> {
  const db = supabase();
  let linhas: { slug: string; cor: string; tamanho: string; criado_em?: string; em?: string }[];
  if (!db) linhas = mem.aviseMe;
  else {
    const { data, error } = await db.from("avise_me").select("slug,cor,tamanho,criado_em").is("avisado_em", null).limit(5000);
    if (error) throw new Error(`Supabase: ${error.message}`);
    linhas = data ?? [];
  }
  const grupos = new Map<string, { slug: string; cor: string; tamanho: string; total: number; ultimo: string }>();
  for (const l of linhas) {
    const k = `${l.slug}|${l.cor}|${l.tamanho}`;
    const quando = l.criado_em ?? l.em ?? "";
    const gq = grupos.get(k) ?? { slug: l.slug, cor: l.cor, tamanho: l.tamanho, total: 0, ultimo: quando };
    gq.total += 1;
    if (quando > gq.ultimo) gq.ultimo = quando;
    grupos.set(k, gq);
  }
  return [...grupos.values()].sort((a, b) => b.total - a.total);
}
