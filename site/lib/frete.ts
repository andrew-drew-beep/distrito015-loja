import "server-only";
import { freteReal, integracoes, loja } from "./config";
import { catalogo } from "./catalogo";
import { soDigitos } from "./formato";
import type { ItemSacola, OpcaoFrete } from "./tipos";

export class ErroFrete extends Error {}

/** Sorocaba-SP: CEP 18000-001 a 18109-999 (faixa dos Correios). */
export const cepEmSorocaba = (cep: string) => {
  const n = Number(soDigitos(cep));
  return soDigitos(cep).length === 8 && n >= 18000001 && n <= 18109999;
};

/** Entrega própria em Sorocaba, no mesmo dia, com taxa fixa. */
function entregaLocal(itens: ItemSacola[], valorCentavos: number): OpcaoFrete[] {
  const taxa = loja.entregaLocalTaxaCentavos;
  if (taxa === null && loja.modo === "producao") throw new ErroFrete("Taxa de entrega não configurada (TAXA_ENTREGA_LOCAL).");
  const encomenda = itens.some((i) => catalogo.find((c) => c.slug === i.slug)?.tipo === "revenda");
  return aplicarFreteGratis(
    [{
      id: "sorocaba-mesmo-dia",
      nome: "Entrega em Sorocaba",
      empresa: "",
      precoCentavos: taxa ?? 0,
      prazoDias: null,
      prazoTexto: encomenda ? "No mesmo dia em que a peça chegar até nós" : "Entrega no mesmo dia",
      taxaPendente: taxa === null,
      teste: false,
    }],
    valorCentavos
  );
}

/** Cotação de frete. Sorocaba: entrega no mesmo dia. Fora: Melhor Envio quando configurado; opção de teste no modo demo. */
export async function cotarFrete(cepDestino: string, itens: ItemSacola[], valorCentavos: number): Promise<OpcaoFrete[]> {
  const cep = soDigitos(cepDestino);
  if (cep.length !== 8) throw new ErroFrete("CEP inválido.");
  if (cepEmSorocaba(cep)) return entregaLocal(itens, valorCentavos);

  if (!freteReal()) {
    if (loja.modo === "producao") throw new ErroFrete("Frete não configurado (MELHOR_ENVIO_TOKEN / CEP_ORIGEM).");
    // R$ 0,50 é valor de teste, só para a regra de frete grátis aparecer na demonstração.
    return aplicarFreteGratis(
      [{ id: "teste", nome: "Frete de teste", empresa: "Modo demo", precoCentavos: 50, prazoDias: null, teste: true }],
      valorCentavos
    );
  }

  const produtos = itens.map((i, n) => {
    const p = catalogo.find((c) => c.slug === i.slug);
    if (!p?.embalagem) throw new ErroFrete(`Peso e medidas da embalagem não cadastrados: ${p?.nome ?? i.slug}.`);
    return {
      id: `${i.slug}-${n}`,
      width: p.embalagem.larguraCm,
      height: p.embalagem.alturaCm,
      length: p.embalagem.comprimentoCm,
      weight: p.embalagem.pesoKg,
      insurance_value: p.precoCentavos / 100,
      quantity: i.qtd,
    };
  });

  const base = integracoes.melhorEnvioSandbox ? "https://sandbox.melhorenvio.com.br" : "https://melhorenvio.com.br";
  const r = await fetch(`${base}/api/v2/me/shipment/calculate`, {
    method: "POST",
    headers: {
      Accept: "application/json",
      "Content-Type": "application/json",
      Authorization: `Bearer ${integracoes.melhorEnvioToken}`,
      "User-Agent": `Distrito015 Loja (${integracoes.emailLojista ?? "contato@distrito015"})`,
    },
    body: JSON.stringify({
      from: { postal_code: integracoes.cepOrigem },
      to: { postal_code: cep },
      products: produtos,
      options: { receipt: false, own_hand: false, insurance_value: valorCentavos / 100 },
    }),
    cache: "no-store",
  });
  if (!r.ok) throw new ErroFrete(`Não foi possível cotar o frete agora (${r.status}).`);
  const dados = (await r.json()) as Array<{
    id: number;
    name: string;
    price?: string;
    custom_price?: string;
    delivery_time?: number;
    custom_delivery_time?: number;
    company?: { name: string };
    error?: string;
  }>;

  const opcoes = dados
    .filter((d) => !d.error && (d.custom_price ?? d.price))
    .map((d) => ({
      id: String(d.id),
      nome: d.name,
      empresa: d.company?.name ?? "",
      precoCentavos: Math.round(Number(d.custom_price ?? d.price) * 100),
      prazoDias: d.custom_delivery_time ?? d.delivery_time ?? null,
      teste: false,
    }))
    .sort((a, b) => a.precoCentavos - b.precoCentavos);
  return aplicarFreteGratis(opcoes, valorCentavos);
}

/** Acima do mínimo, a opção mais barata sai de graça; as mais rápidas continuam pagas. */
function aplicarFreteGratis(opcoes: OpcaoFrete[], subtotalCentavos: number): OpcaoFrete[] {
  const min = loja.freteGratisMinCentavos;
  if (!min || subtotalCentavos < min || opcoes.length === 0 || opcoes[0].taxaPendente) return opcoes;
  const [primeira, ...resto] = opcoes;
  return [{ ...primeira, precoOriginalCentavos: primeira.precoCentavos, precoCentavos: 0, gratis: true }, ...resto];
}
