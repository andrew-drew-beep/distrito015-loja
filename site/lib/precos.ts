// Cálculos de preço usados no navegador e no servidor (mesma conta dos dois lados).

/** Desconto do Pix numa peça, em centavos, arredondado por unidade. */
export function descontoPixUnit(precoCentavos: number, pct: number | null | undefined): number {
  if (!pct || pct <= 0) return 0;
  return Math.round((precoCentavos * pct) / 100);
}

export function precoPix(precoCentavos: number, pct: number | null | undefined): number {
  return precoCentavos - descontoPixUnit(precoCentavos, pct);
}

/** Desconto do Pix numa lista de itens: soma por unidade, para bater com o preço mostrado no card. */
export function descontoPixItens(
  itens: { precoUnitCentavos: number; qtd: number }[],
  pct: number | null | undefined
): number {
  return itens.reduce((s, i) => s + descontoPixUnit(i.precoUnitCentavos, pct) * i.qtd, 0);
}

/** Quanto falta para o frete grátis. null = sem frete grátis configurado. */
export function faltaFreteGratis(subtotalCentavos: number, minimoCentavos: number | null | undefined): number | null {
  if (!minimoCentavos || minimoCentavos <= 0) return null;
  return Math.max(0, minimoCentavos - subtotalCentavos);
}
