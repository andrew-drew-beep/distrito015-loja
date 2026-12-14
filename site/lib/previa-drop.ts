import { loja } from "./config";

export const opcoesPrevia = [
  { modo: "normal", rotulo: "Home normal" },
  { modo: "contagem", rotulo: "Contagem" },
  { modo: "drop", rotulo: "Drop no ar" },
  { modo: "virada", rotulo: "Virada em 15 s" },
] as const;

export type ModoPreviaDrop = (typeof opcoesPrevia)[number]["modo"];

export function previaDropDisponivel() {
  return loja.modo === "demo" && (process.env.VERCEL_ENV === "preview" || process.env.NODE_ENV === "development");
}

export function modoPreviaDrop(valor: string | undefined) {
  if (!previaDropDisponivel()) return null;
  return opcoesPrevia.find(({ modo }) => modo === valor)?.modo ?? null;
}

export function inicioPreviaDrop(modo: ModoPreviaDrop | null, agora: number) {
  if (modo === "virada") return new Date(agora + 15_000).toISOString();
  if (modo === "contagem") return new Date(agora + 198_000_000).toISOString(); // dois dias e sete horas
  return null;
}
