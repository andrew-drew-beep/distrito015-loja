// Valores que o navegador pode ler. O Next só embute NEXT_PUBLIC_* quando a referência é literal.
const v = (x: string | undefined) => (x && x.trim() !== "" ? x.trim() : null);

export const publico = {
  mpPublicKey: v(process.env.NEXT_PUBLIC_MP_PUBLIC_KEY),
  whatsapp: v(process.env.NEXT_PUBLIC_WHATSAPP) ?? "5515991901931",
  dropData: v(process.env.NEXT_PUBLIC_DROP_DATA),
};

export const waLinkPublico = (texto: string) =>
  publico.whatsapp ? `https://wa.me/${publico.whatsapp}?text=${encodeURIComponent(texto)}` : null;
