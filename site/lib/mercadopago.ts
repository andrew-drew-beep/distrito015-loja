import "server-only";
import crypto from "node:crypto";
import { integracoes, loja } from "./config";
import type { Pedido, StatusPedido } from "./tipos";

const API = "https://api.mercadopago.com";

export type PagamentoMP = {
  id: number;
  status: string; // approved | pending | in_process | rejected | cancelled | refunded | charged_back
  status_detail: string;
  payment_method_id: string;
  payment_type_id: string;
  installments?: number;
  external_reference?: string;
  transaction_amount: number;
  date_of_expiration?: string | null;
  point_of_interaction?: {
    transaction_data?: { qr_code?: string; qr_code_base64?: string; ticket_url?: string };
  };
};

async function mp<T>(path: string, init: RequestInit & { idempotencia?: string } = {}): Promise<T> {
  const r = await fetch(`${API}${path}`, {
    ...init,
    headers: {
      Authorization: `Bearer ${integracoes.mpAccessToken}`,
      "Content-Type": "application/json",
      ...(init.idempotencia ? { "X-Idempotency-Key": init.idempotencia } : {}),
      ...(init.headers ?? {}),
    },
    cache: "no-store",
  });
  const corpo = await r.json().catch(() => ({}));
  if (!r.ok) {
    const msg = (corpo as { message?: string }).message ?? r.statusText;
    throw new Error(`Mercado Pago ${r.status}: ${msg}`);
  }
  return corpo as T;
}

/**
 * Cria o pagamento a partir do formData do Payment Brick.
 * O valor SEMPRE vem do pedido salvo no servidor, nunca do navegador.
 */
export async function criarPagamento(pedido: Pedido, formData: Record<string, unknown>): Promise<PagamentoMP> {
  const metodo = String(formData.payment_method_id ?? "");
  const payerBrick = (formData.payer ?? {}) as Record<string, unknown>;
  const [primeiro, ...resto] = pedido.cliente.nome.trim().split(/\s+/);

  const corpo: Record<string, unknown> = {
    ...formData,
    transaction_amount: pedido.totalCentavos / 100,
    description: `Pedido ${pedido.id} — Distrito015`,
    external_reference: pedido.id,
    statement_descriptor: "DISTRITO015",
    notification_url: `${loja.siteUrl}/api/webhooks/mercadopago`,
    payer: {
      ...payerBrick,
      email: (payerBrick.email as string) || pedido.cliente.email,
      first_name: primeiro,
      last_name: resto.join(" ") || undefined,
      identification: (payerBrick.identification as object) ?? { type: "CPF", number: pedido.cliente.cpf },
    },
    additional_info: {
      items: pedido.itens.map((i) => ({
        id: `${i.slug}-${i.cor}-${i.tamanho}`,
        title: `${i.nome} (${i.cor}, ${i.tamanho})`,
        quantity: i.qtd,
        unit_price: i.precoUnitCentavos / 100,
        category_id: "fashion",
      })),
      shipments: {
        receiver_address: {
          zip_code: pedido.endereco.cep,
          street_name: pedido.endereco.rua,
          street_number: pedido.endereco.numero,
          city_name: pedido.endereco.cidade,
          state_name: pedido.endereco.uf,
        },
      },
    },
  };

  if (metodo === "pix") {
    corpo.date_of_expiration = new Date(Date.now() + loja.pixExpiraMin * 60_000).toISOString().replace("Z", "+00:00");
  }

  return mp<PagamentoMP>("/v1/payments", {
    method: "POST",
    body: JSON.stringify(corpo),
    idempotencia: `${pedido.id}-${crypto.randomUUID()}`,
  });
}

export const buscarPagamento = (id: string | number) => mp<PagamentoMP>(`/v1/payments/${id}`);

export function statusDoPagamento(p: PagamentoMP): StatusPedido {
  switch (p.status) {
    case "approved":
      return "pago";
    case "pending":
    case "in_process":
    case "authorized":
      return "aguardando_pagamento";
    case "rejected":
      return "recusado";
    case "cancelled":
      return p.payment_method_id === "pix" ? "expirado" : "cancelado";
    case "refunded":
    case "charged_back":
      return "reembolsado";
    default:
      return "aguardando_pagamento";
  }
}

/** Copia os dados do pagamento para o pedido. Não regride status operacionais (encomendado, postado...). */
export function aplicarPagamento(pedido: Pedido, p: PagamentoMP): StatusPedido {
  pedido.pagamento.mpPaymentId = String(p.id);
  pedido.pagamento.mpStatus = p.status;
  pedido.pagamento.mpStatusDetalhe = p.status_detail;
  pedido.pagamento.metodo = p.payment_method_id === "pix" ? "pix" : p.payment_type_id === "credit_card" ? "cartao" : "outro";
  if (p.installments) pedido.pagamento.parcelas = p.installments;
  const td = p.point_of_interaction?.transaction_data;
  if (td?.qr_code) {
    pedido.pagamento.pix = {
      qrCode: td.qr_code,
      qrCodeBase64: td.qr_code_base64 ?? null,
      ticketUrl: td.ticket_url ?? null,
      expiraEm: p.date_of_expiration ?? null,
    };
  }
  return statusDoPagamento(p);
}

/**
 * Valida a assinatura do webhook (cabeçalho x-signature).
 * Manifesto: "id:{data.id};request-id:{x-request-id};ts:{ts};" assinado com HMAC-SHA256.
 */
export function assinaturaValida(xSignature: string | null, xRequestId: string | null, dataId: string): boolean {
  const segredo = integracoes.mpWebhookSecret;
  if (!segredo) return loja.modo === "demo"; // em produção o segredo é obrigatório
  if (!xSignature) return false;
  const partes = Object.fromEntries(
    xSignature.split(",").map((s) => s.split("=").map((x) => x.trim()) as [string, string])
  );
  const ts = partes.ts;
  const v1 = partes.v1;
  if (!ts || !v1) return false;
  const id = /^[a-z0-9]+$/i.test(dataId) ? dataId.toLowerCase() : dataId;
  let manifesto = `id:${id};`;
  if (xRequestId) manifesto += `request-id:${xRequestId};`;
  manifesto += `ts:${ts};`;
  const esperado = crypto.createHmac("sha256", segredo).update(manifesto).digest("hex");
  try {
    return crypto.timingSafeEqual(Buffer.from(esperado, "hex"), Buffer.from(v1, "hex"));
  } catch {
    return false;
  }
}
