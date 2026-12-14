import { assinaturaValida } from "@/lib/mercadopago";
import { buscarPagamento } from "@/lib/mercadopago";
import { sincronizarComMP } from "@/lib/pedidos";
import { pagamentoReal } from "@/lib/config";
import { erro, ok } from "@/lib/resposta";

// Notificações de pagamento do Mercado Pago. Responder 200 rápido; a verdade vem da consulta à API.
export async function POST(req: Request) {
  const url = new URL(req.url);
  const corpo = (await req.json().catch(() => ({}))) as { type?: string; action?: string; data?: { id?: string | number } };
  const tipo = corpo.type ?? url.searchParams.get("type") ?? url.searchParams.get("topic");
  const dataId = String(corpo.data?.id ?? url.searchParams.get("data.id") ?? url.searchParams.get("id") ?? "");

  if (!dataId) return ok({ ignorado: true });
  if (!assinaturaValida(req.headers.get("x-signature"), req.headers.get("x-request-id"), url.searchParams.get("data.id") ?? dataId))
    return erro("Assinatura inválida.", 401);
  if (tipo !== "payment" || !pagamentoReal()) return ok({ ignorado: true });

  try {
    const pagamento = await buscarPagamento(dataId);
    if (pagamento.external_reference) await sincronizarComMP(pagamento.external_reference, dataId);
    return ok({ recebido: true });
  } catch (e) {
    console.error("[webhook mp]", e);
    return erro("Falha ao processar.", 500); // MP tenta de novo
  }
}
