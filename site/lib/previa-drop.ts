import { loja } from "./config";

export const opcoesPrevia = [
  { modo: "normal", rotulo: "Home normal" },
  { modo: "contagem", rotulo: "Contagem" },
  { modo: "drop", rotulo: "Drop no ar" },
  { modo: "virada", rotulo: "Virada em 15 s" },
] as const;

export type ModoPreviaDrop = (typeof opcoesPrevia)[number]["modo"];

/** Prévia do dia de drop: liberada enquanto a loja estiver em modo demonstração (some sozinha em produção real). */
export function previaDropDisponivel() {
  return loja.modo === "demo";
}

/** No endereço principal, a barra de teste só aparece para quem entra pelo link de prévia (?previa=...). */
export function mostrarControlesPrevia(modo: ModoPreviaDrop | null) {
  return previaDropDisponivel() && (modo !== null || process.env.VERCEL_ENV !== "production");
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
