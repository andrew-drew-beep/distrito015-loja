export type ItemSacola = { slug: string; cor: string; tamanho: string; qtd: number };

export type StatusPedido =
  | "aguardando_pagamento"
  | "pago"
  | "encomendado" // revenda: peça comprada na loja oficial
  | "postado"
  | "entregue"
  | "recusado"
  | "expirado"
  | "cancelado"
  | "reembolsado";

export const ROTULO_STATUS: Record<StatusPedido, string> = {
  aguardando_pagamento: "Aguardando pagamento",
  pago: "Pagamento aprovado",
  encomendado: "Peça encomendada na loja oficial",
  postado: "Postado",
  entregue: "Entregue",
  recusado: "Pagamento recusado",
  expirado: "Pix expirado",
  cancelado: "Cancelado",
  reembolsado: "Reembolsado",
};

export type ItemPedido = {
  slug: string;
  nome: string;
  tipo: "propria" | "revenda";
  marca: string;
  refOficial: string | null;
  cor: string;
  tamanho: string;
  qtd: number;
  precoUnitCentavos: number;
};

export type OpcaoFrete = {
  id: string;
  nome: string;
  empresa: string;
  precoCentavos: number;
  prazoDias: number | null;
  prazoTexto?: string; // prazo que não é em dias úteis (ex.: entrega no mesmo dia)
  taxaPendente?: boolean; // taxa ainda não informada pela marca
  teste: boolean;
  gratis?: boolean; // frete grátis aplicado pelo valor mínimo
  precoOriginalCentavos?: number;
};

export type Pedido = {
  id: string;
  criadoEm: string;
  atualizadoEm: string;
  status: StatusPedido;
  tokenAcesso: string;
  cliente: { nome: string; email: string; cpf: string; telefone: string };
  endereco: {
    cep: string;
    rua: string;
    numero: string;
    complemento: string;
    bairro: string;
    cidade: string;
    uf: string;
  };
  itens: ItemPedido[];
  subtotalCentavos: number;
  freteCentavos: number;
  descontoCentavos: number; // aplicado (hoje só o do Pix, quando o pagamento é Pix)
  descontoPixCentavos: number; // quanto o Pix desconta neste pedido (0 = sem desconto)
  totalCentavos: number; // total a cobrar no método escolhido
  frete: OpcaoFrete;
  pagamento: {
    metodo?: "pix" | "cartao" | "outro";
    mpPaymentId?: string;
    mpStatus?: string;
    mpStatusDetalhe?: string;
    parcelas?: number;
    pix?: { qrCode: string; qrCodeBase64: string | null; ticketUrl: string | null; expiraEm: string | null };
    simulado?: boolean;
    lembreteEnviadoEm?: string; // e-mail de "Pix vencendo" já enviado
  };
  rastreio: string | null;
  compraOficial: string | null; // nº do pedido / NF da loja oficial (revenda)
  notaInterna: string | null;
  historico: { em: string; status: StatusPedido; nota?: string }[];
  origem: Record<string, string>;
  aceiteTermosEm: string;
  temPrecoTeste: boolean;
};
