import { NextResponse } from "next/server";
import { adminLiberado } from "@/lib/admin";
import { atualizarPedido, mudarStatus } from "@/lib/store";
import { emailStatus } from "@/lib/email";
import type { StatusPedido } from "@/lib/tipos";

const ACOES: Record<string, StatusPedido> = {
  encomendado: "encomendado",
  postado: "postado",
  entregue: "entregue",
  cancelado: "cancelado",
};

export async function POST(req: Request, ctx: { params: Promise<{ id: string }> }) {
  if (!(await adminLiberado())) return NextResponse.json({ erro: "Não autorizado." }, { status: 401 });
  const { id } = await ctx.params;
  const f = await req.formData();
  const acao = String(f.get("acao") ?? "salvar");
  const rastreio = String(f.get("rastreio") ?? "").trim();
  const compraOficial = String(f.get("compraOficial") ?? "").trim();
  const notaInterna = String(f.get("notaInterna") ?? "").trim();

  if (acao === "postado" && !rastreio) {
    return NextResponse.redirect(new URL(`/admin/pedidos/${id}?erro=rastreio`, req.url), 303);
  }
  let avisar = false;
  const p = await atualizarPedido(id, (x) => {
    if (rastreio) x.rastreio = rastreio;
    if (compraOficial) x.compraOficial = compraOficial;
    x.notaInterna = notaInterna || x.notaInterna;
    const novo = ACOES[acao];
    if (novo && x.status !== novo) {
      mudarStatus(x, novo, "Painel");
      avisar = novo !== "encomendado";
    }
  });
  if (!p) return NextResponse.json({ erro: "Pedido não encontrado." }, { status: 404 });
  if (avisar) emailStatus(p).catch(console.error);
  return NextResponse.redirect(new URL(`/admin/pedidos/${id}`, req.url), 303);
}
