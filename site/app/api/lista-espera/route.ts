import { entrarNaLista } from "@/lib/store";
import { corpoJson, erro, ok } from "@/lib/resposta";
import { soDigitos } from "@/lib/formato";

export async function POST(req: Request) {
  const b = await corpoJson<{ email?: string; whatsapp?: string; drop?: string }>(req);
  const email = b?.email?.trim().toLowerCase() ?? "";
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return erro("E-mail inválido.");
  const wa = b?.whatsapp ? soDigitos(b.whatsapp) : "";
  const drop = (b?.drop ?? "geral").slice(0, 40);
  try {
    await entrarNaLista(email, wa.length >= 10 ? wa : null, drop);
    return ok({ ok: true });
  } catch (e) {
    console.error(e);
    return erro("Não deu para salvar agora. Tenta de novo.", 500);
  }
}
