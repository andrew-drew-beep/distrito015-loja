import { loja, pagamentoReal } from "@/lib/config";
import { aplicarPagamento, criarPagamento } from "@/lib/mercadopago";
import { transicionar } from "@/lib/pedidos";
import { atualizarPedido, buscarPedido } from "@/lib/store";
import { emailPagamentoAprovado } from "@/lib/email";
import { corpoJson, erro, ok } from "@/lib/resposta";

type Corpo = {
  pedidoId: string;
  token: string;
  formData?: Record<string, unknown>;
  simular?: "pix" | "cartao";
};

const PODE_PAGAR = ["aguardando_pagamento", "recusado", "expirado"];

export async function POST(req: Request) {
  const b = await corpoJson<Corpo>(req);
  if (!b?.pedidoId || !b.token) return erro("Dados inválidos.");
  const pedido = await buscarPedido(b.pedidoId);
  if (!pedido || pedido.tokenAcesso !== b.token) return erro("Pedido não encontrado.", 404);
  if (!PODE_PAGAR.includes(pedido.status)) return erro("Este pedido não aceita novo pagamento.", 409);

  // ---- Modo demo: pagamento simulado, nada é cobrado ----
  if (!pagamentoReal()) {
    if (loja.modo === "producao") return erro("Pagamento não configurado.", 503);
    if (b.simular !== "pix" && b.simular !== "cartao") return erro("Escolha Pix ou cartão.");
    let virouPago = false;
    const p = await atualizarPedido(pedido.id, (x) => {
      x.pagamento = { metodo: b.simular, simulado: true, mpStatus: "simulado" };
      if (b.simular === "pix") {
        x.pagamento.pix = {
          qrCode: "PIX-DE-TESTE-DISTRITO015-NAO-PAGAVEL",
          qrCodeBase64: null,
          ticketUrl: null,
          expiraEm: new Date(Date.now() + loja.pixExpiraMin * 60_000).toISOString(),
        };
        transicionar(x, "aguardando_pagamento", "Pix simulado gerado");
      } else {
        x.pagamento.parcelas = 1;
        virouPago = transicionar(x, "pago", "Cartão simulado aprovado");
      }
    });
    if (p && virouPago) emailPagamentoAprovado(p).catch(console.error);
    return ok({ status: p?.status, pedidoId: pedido.id });
  }

  // ---- Mercado Pago ----
  if (!b.formData || typeof b.formData !== "object") return erro("Dados de pagamento ausentes.");
  try {
    const mp = await criarPagamento(pedido, b.formData);
    let virouPago = false;
    const p = await atualizarPedido(pedido.id, (x) => {
      const st = aplicarPagamento(x, mp);
      virouPago = transicionar(x, st, `Mercado Pago: ${mp.status}/${mp.status_detail}`);
    });
    if (p && virouPago) emailPagamentoAprovado(p).catch(console.error);
    return ok({ status: p?.status, statusDetalhe: mp.status_detail, pedidoId: pedido.id });
  } catch (e) {
    console.error(e);
    return erro("Pagamento não processado. Confira os dados ou tente outro meio.", 502);
  }
}
