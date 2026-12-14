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
};

export const drops = [dropUltraPiloto];

export type EstadoDrop = "sem-data" | "em-breve" | "no-ar" | "encerrado";

export function estadoDrop(d: Drop, agora = Date.now()): EstadoDrop {
  if (d.esgotado || (d.fim && new Date(d.fim).getTime() <= agora)) return "encerrado";
  if (!d.inicio) return "sem-data";
  return new Date(d.inicio).getTime() <= agora ? "no-ar" : "em-breve";
}

export const dropAtual = (agora = Date.now()) => drops.find((d) => estadoDrop(d, agora) !== "encerrado") ?? null;
export const dropNoAr = (agora = Date.now()) => drops.find((d) => estadoDrop(d, agora) === "no-ar") ?? null;
export const dropsEncerrados = (agora = Date.now()) => drops.filter((d) => estadoDrop(d, agora) === "encerrado");
