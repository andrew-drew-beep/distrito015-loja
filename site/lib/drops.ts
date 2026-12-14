import { loja } from "./config";

// Drops da marca. O arquivo (/arquivo) mostra os encerrados; a home muda de layout com um drop no ar.
export type Drop = {
  slug: string;
  nome: string;
  linha: string;
  inicio: string | null; // ISO 8601 com fuso — dado ainda não disponível enquanto null
  fim: string | null; // quando encerra (ou esgota). null = sem data de fim informada
  esgotado: boolean; // a marca marca quando acabou
  pecas: string[]; // slugs do catálogo
  imagem: string;
  banner?: { desktop: string; celular: string; descricao: string };
};

export const dropUltraPiloto: Drop = {
  slug: "ultra-piloto",
  nome: "ULTRA — Piloto",
  linha: "ULTRA",
  inicio: loja.dropData,
  fim: process.env.DROP_FIM?.trim() || null,
  esgotado: process.env.DROP_ESGOTADO === "1",
  pecas: ["gangster"],
  imagem: "/editorial/gangster-cabide.webp",
  banner: {
    desktop: "/editorial/ultra-piloto-no-ar.webp",
    celular: "/editorial/ultra-piloto-no-ar-mobile.webp",
    descricao: "Modelo em movimento com a camiseta Gangster, vista de costas",
  },
};

export const drops = [dropUltraPiloto];

export type EstadoDrop = "sem-data" | "em-breve" | "no-ar" | "encerrado";

export function estadoDrop(d: Drop, agora = Date.now()): EstadoDrop {
  if (d.esgotado || (d.fim && new Date(d.fim).getTime() <= agora)) return "encerrado";
  const inicio = Date.parse(d.inicio ?? "");
  if (!Number.isFinite(inicio)) return "sem-data";
  return inicio <= agora ? "no-ar" : "em-breve";
}

export const dropAtual = (agora = Date.now()) => drops.find((d) => estadoDrop(d, agora) !== "encerrado") ?? null;
export const dropNoAr = (agora = Date.now()) => drops.find((d) => estadoDrop(d, agora) === "no-ar") ?? null;
export const dropProgramado = (agora = Date.now()) => drops
  .filter((d): d is Drop & { inicio: string } => Boolean(d.inicio) && estadoDrop(d, agora) === "em-breve")
  .sort((a, b) => Date.parse(a.inicio) - Date.parse(b.inicio))[0] ?? null;
export const dropsEncerrados = (agora = Date.now()) => drops.filter((d) => estadoDrop(d, agora) === "encerrado");
