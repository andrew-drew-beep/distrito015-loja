import { loja } from "./config";
import { estadoDrop, type PeriodoDrop } from "./calendario-drop";

export { estadoDrop } from "./calendario-drop";

export type Drop = PeriodoDrop & {
  slug: string;
  nome: string;
  linha: string;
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

export const dropAtual = (agora = Date.now()) => drops.find((d) => estadoDrop(d, agora) !== "encerrado") ?? null;
export const dropNoAr = (agora = Date.now()) => drops.find((d) => estadoDrop(d, agora) === "no-ar") ?? null;
export const dropProgramado = (agora = Date.now()) => drops
  .filter((d): d is Drop & { inicio: string } => Boolean(d.inicio) && estadoDrop(d, agora) === "em-breve")
  .sort((a, b) => Date.parse(a.inicio) - Date.parse(b.inicio))[0] ?? null;
export const dropsEncerrados = (agora = Date.now()) => drops.filter((d) => estadoDrop(d, agora) === "encerrado");
