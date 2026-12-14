import { produtoPorSlug } from "@/lib/catalogo";
import { registrarAviseMe } from "@/lib/store";
import { corpoJson, erro, ok } from "@/lib/resposta";
import { soDigitos } from "@/lib/formato";

type Corpo = { slug?: string; cor?: string; tamanho?: string; contato?: string };

/** Um campo só: aceita e-mail ou WhatsApp. */
export async function POST(req: Request) {
  const b = await corpoJson<Corpo>(req);
  const p = b?.slug ? produtoPorSlug(b.slug) : undefined;
  if (!p) return erro("Peça não encontrada.", 404);
  const cor = p.cores.find((c) => c.id === b?.cor);
  if (!cor || !b?.tamanho || !p.tamanhos.includes(b.tamanho)) return erro("Cor ou tamanho inválido.");
  const contato = (b.contato ?? "").trim();
  const ehEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(contato);
  const digitos = soDigitos(contato);
  if (!ehEmail && (digitos.length < 10 || digitos.length > 13)) return erro("Informe um e-mail ou WhatsApp com DDD.");
  try {
    await registrarAviseMe({
      slug: p.slug,
      cor: cor.id,
      tamanho: b.tamanho,
      email: ehEmail ? contato.toLowerCase() : null,
      whatsapp: ehEmail ? null : digitos,
    });
    return ok({ ok: true });
  } catch (e) {
    console.error(e);
    return erro("Não deu para salvar agora. Tenta de novo.", 500);
  }
}
