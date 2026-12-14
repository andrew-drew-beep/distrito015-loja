import { loja, pagamentoReal } from "@/lib/config";
import { aplicarPagamento, criarPagamento } from "@/lib/mercadopago";
import { aplicarMetodo, transicionar } from "@/lib/pedidos";
import { atualizarPedido, buscarPedido } from "@/lib/store";
import { emailPagamentoAprovado } from "@/lib/email";
import { corpoJson, erro, ok } from "@/lib/resposta";

type Corpo = {
  pedidoId: string;
  token: string;
  formData?: Record<string, unknown>;
  simular?: "pix" | "cartao";
  novoPix?: boolean; // gerar outro Pix na página do pedido (o anterior venceu)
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
    const metodo = b.novoPix ? "pix" : b.simular;
    if (metodo !== "pix" && metodo !== "cartao") return erro("Escolha Pix ou cartão.");
    let virouPago = false;
    const p = await atualizarPedido(pedido.id, (x) => {
      aplicarMetodo(x, metodo);
      x.pagamento = { metodo, simulado: true, mpStatus: "simulado" };
      if (metodo === "pix") {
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
    return ok({ status: p?.status, pedidoId: pedido.id, totalCentavos: p?.totalCentavos });
  }

  // ---- Mercado Pago ----
  // Novo Pix pela página do pedido: o servidor monta o pedido de Pix, sem formulário.
  const formData = b.novoPix ? { payment_method_id: "pix", payer: { email: pedido.cliente.email } } : b.formData;
  if (!formData || typeof formData !== "object") return erro("Dados de pagamento ausentes.");
  const metodo = String(formData.payment_method_id) === "pix" ? "pix" : "cartao";
  try {
    // O valor cobrado sai do pedido salvo, já com o desconto do método (Pix) aplicado.
    const comMetodo = await atualizarPedido(pedido.id, (x) => aplicarMetodo(x, metodo));
    if (!comMetodo) return erro("Pedido não encontrado.", 404);
    const mp = await criarPagamento(comMetodo, formData);
    let virouPago = false;
    const p = await atualizarPedido(pedido.id, (x) => {
      delete x.pagamento.lembreteEnviadoEm;
      const st = aplicarPagamento(x, mp);
      virouPago = transicionar(x, st, `Mercado Pago: ${mp.status}/${mp.status_detail}`);
    });
    if (p && virouPago) emailPagamentoAprovado(p).catch(console.error);
    return ok({ status: p?.status, statusDetalhe: mp.status_detail, pedidoId: pedido.id, totalCentavos: p?.totalCentavos });
  } catch (e) {
    console.error(e);
    return erro("Pagamento não processado. Confira os dados ou tente outro meio.", 502);
  }
}
