import { loja, pagamentoReal } from "@/lib/config";
import { transicionar } from "@/lib/pedidos";
import { atualizarPedido, buscarPedido } from "@/lib/store";
import { emailPagamentoAprovado } from "@/lib/email";
import { corpoJson, erro, ok } from "@/lib/resposta";

/** Só existe no modo demo: simula a confirmação do Pix. */
export async function POST(req: Request) {
  if (pagamentoReal() || loja.modo !== "demo") return erro("Indisponível.", 404);
  const b = await corpoJson<{ pedidoId: string; token: string }>(req);
  const pedido = b && (await buscarPedido(b.pedidoId));
  if (!pedido || pedido.tokenAcesso !== b!.token) return erro("Pedido não encontrado.", 404);
  let virouPago = false;
  const p = await atualizarPedido(pedido.id, (x) => {
    virouPago = transicionar(x, "pago", "Pix simulado confirmado");
  });
  if (p && virouPago) emailPagamentoAprovado(p).catch(console.error);
  return ok({ status: p?.status });
}
