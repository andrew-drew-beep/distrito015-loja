import "server-only";
import crypto from "node:crypto";
import { loja, pagamentoReal } from "./config";
import { produtoPorSlug } from "./catalogo";
import { cotarFrete } from "./frete";
import { cpfValido, soDigitos } from "./formato";
import { descontoPixItens } from "./precos";
import { aplicarPagamento, buscarPagamento } from "./mercadopago";
import { emailPagamentoAprovado } from "./email";
import { atualizarPedido, buscarPedido, mudarStatus } from "./store";
import type { ItemPedido, ItemSacola, Pedido, StatusPedido } from "./tipos";

export class ErroPedido extends Error {}

export type EntradaPedido = {
  itens: ItemSacola[];
  cliente: { nome: string; email: string; cpf: string; telefone: string };
  endereco: Pedido["endereco"];
  freteId: string;
  aceiteTermos: boolean;
  origem?: Record<string, string>;
};

const OPERACIONAIS: StatusPedido[] = ["encomendado", "postado", "entregue"];

function novoId() {
  const alfabeto = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  const bytes = crypto.randomBytes(6);
  return "D015-" + [...bytes].map((b) => alfabeto[b % alfabeto.length]).join("");
}

/** Monta o pedido a partir do catálogo do servidor. Preço e frete do navegador são ignorados. */
export async function montarPedido(e: EntradaPedido): Promise<Pedido> {
  if (!e.aceiteTermos) throw new ErroPedido("É preciso aceitar a política de trocas e privacidade.");
  if (!Array.isArray(e.itens) || e.itens.length === 0) throw new ErroPedido("Sacola vazia.");
  if (e.itens.length > 20) throw new ErroPedido("Pedido com itens demais.");

  const nome = e.cliente?.nome?.trim() ?? "";
  const email = e.cliente?.email?.trim().toLowerCase() ?? "";
  const cpf = soDigitos(e.cliente?.cpf ?? "");
  const telefone = soDigitos(e.cliente?.telefone ?? "");
  if (nome.split(/\s+/).length < 2) throw new ErroPedido("Informe nome e sobrenome.");
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) throw new ErroPedido("E-mail inválido.");
  if (!cpfValido(cpf)) throw new ErroPedido("CPF inválido.");
  if (telefone.length < 10) throw new ErroPedido("Telefone inválido.");

  const end = e.endereco;
  const cep = soDigitos(end?.cep ?? "");
  if (cep.length !== 8 || !end.rua || !end.numero || !end.bairro || !end.cidade || !/^[A-Z]{2}$/.test(end.uf ?? ""))
    throw new ErroPedido("Endereço incompleto.");

  const itens: ItemPedido[] = e.itens.map((i) => {
    const p = produtoPorSlug(i.slug);
    if (!p) throw new ErroPedido(`Produto indisponível: ${i.slug}.`);
    const cor = p.cores.find((c) => c.id === i.cor);
    if (!cor) throw new ErroPedido(`Cor indisponível para ${p.nome}.`);
    if (!p.tamanhos.includes(i.tamanho) || p.tamanhosEsgotados?.includes(i.tamanho))
      throw new ErroPedido(`Tamanho ${i.tamanho} indisponível para ${p.nome}.`);
    const qtd = Math.floor(Number(i.qtd));
    if (!(qtd >= 1 && qtd <= 10)) throw new ErroPedido("Quantidade inválida.");
    if (loja.modo === "producao" && p.precoTeste) throw new ErroPedido(`${p.nome} ainda está com preço de teste.`);
    return {
      slug: p.slug,
      nome: p.nome,
      tipo: p.tipo,
      marca: p.marca,
      refOficial: p.refOficial,
      cor: cor.nome,
      tamanho: i.tamanho,
      qtd,
      precoUnitCentavos: p.precoCentavos,
    };
  });

  const subtotal = itens.reduce((s, i) => s + i.precoUnitCentavos * i.qtd, 0);
  const opcoes = await cotarFrete(cep, e.itens, subtotal);
  const frete = opcoes.find((o) => o.id === e.freteId);
  if (!frete) throw new ErroPedido("Opção de frete expirou. Calcule de novo.");

  const agora = new Date().toISOString();
  const descontoPix = descontoPixItens(itens, loja.descontoPixPct);
  return {
    id: novoId(),
    criadoEm: agora,
    atualizadoEm: agora,
    status: "aguardando_pagamento",
    tokenAcesso: crypto.randomBytes(16).toString("hex"),
    cliente: { nome, email, cpf, telefone },
    endereco: {
      cep,
      rua: end.rua.trim(),
      numero: end.numero.trim(),
      complemento: (end.complemento ?? "").trim(),
      bairro: end.bairro.trim(),
      cidade: end.cidade.trim(),
      uf: end.uf,
    },
    itens,
    subtotalCentavos: subtotal,
    freteCentavos: frete.precoCentavos,
    descontoCentavos: 0,
    descontoPixCentavos: descontoPix,
    totalCentavos: subtotal + frete.precoCentavos,
    frete,
    pagamento: {},
    rastreio: null,
    compraOficial: null,
    notaInterna: null,
    historico: [{ em: agora, status: "aguardando_pagamento" }],
    origem: e.origem ?? {},
    aceiteTermosEm: agora,
    temPrecoTeste: itens.some((i) => produtoPorSlug(i.slug)?.precoTeste),
  };
}

/** Ajusta desconto e total ao método escolhido. Pix leva o desconto; cartão paga o cheio. */
export function aplicarMetodo(p: Pedido, metodo: "pix" | "cartao" | "outro") {
  const desconto = metodo === "pix" ? (p.descontoPixCentavos ?? 0) : 0;
  p.descontoCentavos = desconto;
  p.totalCentavos = p.subtotalCentavos + p.freteCentavos - desconto;
}

/** Aplica um novo status vindo do pagamento sem desfazer etapas operacionais. Retorna true se virou "pago" agora. */
export function transicionar(p: Pedido, novo: StatusPedido, nota?: string): boolean {
  const antes = p.status;
  if (novo === "pago" && OPERACIONAIS.includes(antes)) return false;
  if (novo === "aguardando_pagamento" && (antes === "pago" || OPERACIONAIS.includes(antes))) return false;
  mudarStatus(p, novo, nota);
  return antes !== "pago" && novo === "pago";
}

/** Consulta o Mercado Pago e atualiza o pedido (usado pelo webhook e pela tela do pedido). */
export async function sincronizarComMP(pedidoId: string, paymentId?: string): Promise<Pedido | null> {
  if (!pagamentoReal()) return null;
  let virouPago = false;
  const atual = await buscarPedido(pedidoId);
  const pagamentoId = paymentId ?? atual?.pagamento.mpPaymentId;
  if (!atual || !pagamentoId) return atual;
  const mp = await buscarPagamento(pagamentoId);
  if (mp.external_reference !== pedidoId) return atual;
  // Aviso atrasado de um Pix anterior (já trocado por um novo) não derruba o pagamento atual.
  // Só a aprovação de um pagamento antigo conta, porque o dinheiro entrou.
  const atualId = atual.pagamento.mpPaymentId;
  if (atualId && String(mp.id) !== atualId && mp.status !== "approved") return atual;
  const final = await atualizarPedido(pedidoId, (p) => {
    const st = aplicarPagamento(p, mp);
    virouPago = transicionar(p, st, `Mercado Pago: ${mp.status}/${mp.status_detail}`);
  });
  if (final && virouPago) await emailPagamentoAprovado(final);
  return final;
}
