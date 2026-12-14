import { montarPedido, ErroPedido, type EntradaPedido } from "@/lib/pedidos";
import { ErroFrete } from "@/lib/frete";
import { salvarPedido } from "@/lib/store";
import { emailPedidoRecebido } from "@/lib/email";
import { corpoJson, erro, ok } from "@/lib/resposta";

export async function POST(req: Request) {
  const b = await corpoJson<EntradaPedido>(req);
  if (!b) return erro("Dados inválidos.");
  try {
    const pedido = await montarPedido(b);
    await salvarPedido(pedido);
    emailPedidoRecebido(pedido).catch(console.error);
    return ok(
      {
        id: pedido.id,
        token: pedido.tokenAcesso,
        totalCentavos: pedido.totalCentavos,
        descontoPixCentavos: pedido.descontoPixCentavos,
        email: pedido.cliente.email,
      },
      201
    );
  } catch (e) {
    if (e instanceof ErroPedido || e instanceof ErroFrete) return erro(e.message, 422);
    console.error(e);
    return erro("Não foi possível registrar o pedido.", 500);
  }
}
