import { buscarPedido } from "@/lib/store";
import { sincronizarComMP } from "@/lib/pedidos";
import { erro, ok } from "@/lib/resposta";
import { visaoPublica } from "@/lib/visao";

export async function GET(req: Request, ctx: { params: Promise<{ id: string }> }) {
  const { id } = await ctx.params;
  const t = new URL(req.url).searchParams.get("t");
  let p = await buscarPedido(id);
  if (!p || !t || p.tokenAcesso !== t) return erro("Pedido não encontrado.", 404);
  if (p.status === "aguardando_pagamento" && p.pagamento.mpPaymentId) {
    p = (await sincronizarComMP(id).catch(() => null)) ?? p;
  }
  return ok(visaoPublica(p));
}
