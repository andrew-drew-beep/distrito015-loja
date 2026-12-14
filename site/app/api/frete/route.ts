import { cotarFrete, ErroFrete } from "@/lib/frete";
import { corpoJson, erro, ok } from "@/lib/resposta";
import type { ItemSacola } from "@/lib/tipos";
import { produtoPorSlug } from "@/lib/catalogo";

export async function POST(req: Request) {
  const b = await corpoJson<{ cep: string; itens: ItemSacola[] }>(req);
  if (!b?.cep || !Array.isArray(b.itens) || b.itens.length === 0) return erro("Informe CEP e itens.");
  const valor = b.itens.reduce((s, i) => s + (produtoPorSlug(i.slug)?.precoCentavos ?? 0) * (i.qtd || 1), 0);
  try {
    const opcoes = await cotarFrete(b.cep, b.itens, valor);
    if (opcoes.length === 0) return erro("Nenhuma opção de entrega para esse CEP.", 422);
    return ok({ opcoes });
  } catch (e) {
    if (e instanceof ErroFrete) return erro(e.message, 422);
    console.error(e);
    return erro("Falha ao cotar o frete.", 500);
  }
}
