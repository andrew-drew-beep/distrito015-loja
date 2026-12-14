import { demoLocalSemBanco, integracoes, loja } from "@/lib/config";
import { atualizarPedido, listarPedidos } from "@/lib/store";
import { emailLembretePix } from "@/lib/email";
import { erro, ok } from "@/lib/resposta";

// Chamado a cada minuto (pg_cron do Supabase ou Vercel Cron). Envia um e-mail por pedido
// quando o Pix está a menos de PIX_LEMBRETE_MIN minutos de vencer.
export const dynamic = "force-dynamic";

async function rodar(req: Request) {
  const segredo = integracoes.cronSegredo;
  if (!segredo) {
    if (!demoLocalSemBanco()) return erro("CRON_SECRET não configurado.", 503);
  } else if (req.headers.get("authorization") !== `Bearer ${segredo}`) {
    return erro("Não autorizado.", 401);
  }
  const agora = Date.now();
  const janela = loja.pixLembreteMin * 60_000;
  const pendentes = await listarPedidos("aguardando_pagamento");
  const enviados: string[] = [];
  for (const p of pendentes) {
    const expira = p.pagamento.pix?.expiraEm ? new Date(p.pagamento.pix.expiraEm).getTime() : null;
    if (p.pagamento.metodo !== "pix" || !expira || p.pagamento.lembreteEnviadoEm) continue;
    const resta = expira - agora;
    if (resta <= 0 || resta > janela) continue;
    // Marca antes de enviar: se duas chamadas chegarem juntas, só uma manda.
    const marcado = await atualizarPedido(p.id, (x) => {
      x.pagamento.lembreteEnviadoEm = new Date().toISOString();
    });
    if (marcado) {
      await emailLembretePix(marcado, Math.ceil(resta / 60_000)).catch(console.error);
      enviados.push(p.id);
    }
  }
  return ok({ verificados: pendentes.length, enviados });
}

export const GET = rodar;
export const POST = rodar;
