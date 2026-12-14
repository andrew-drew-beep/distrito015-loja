import type { Pedido } from "./tipos";

/** O que o comprador pode ver do próprio pedido (sem nota interna nem dados de compra na loja oficial). */
export function visaoPublica(p: Pedido) {
  return {
    id: p.id,
    status: p.status,
    criadoEm: p.criadoEm,
    itens: p.itens.map(({ slug, nome, cor, tamanho, qtd, precoUnitCentavos, tipo, marca }) => ({
      slug, nome, cor, tamanho, qtd, precoUnitCentavos, tipo, marca,
    })),
    subtotalCentavos: p.subtotalCentavos,
    freteCentavos: p.freteCentavos,
    descontoCentavos: p.descontoCentavos,
    descontoPixCentavos: p.descontoPixCentavos ?? 0,
    totalCentavos: p.totalCentavos,
    frete: p.frete,
    endereco: p.endereco,
    cliente: { nome: p.cliente.nome, email: p.cliente.email },
    pagamento: {
      metodo: p.pagamento.metodo ?? null,
      parcelas: p.pagamento.parcelas ?? null,
      statusDetalhe: p.pagamento.mpStatusDetalhe ?? null,
      pix: p.status === "aguardando_pagamento" ? p.pagamento.pix ?? null : null,
      simulado: Boolean(p.pagamento.simulado),
    },
    rastreio: p.rastreio,
    historico: p.historico,
    temPrecoTeste: p.temPrecoTeste,
  };
}
export type VisaoPedido = ReturnType<typeof visaoPublica>;
