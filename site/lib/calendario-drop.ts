export type PeriodoDrop = { inicio: string | null; fim: string | null; esgotado: boolean };
export type EstadoDrop = "sem-data" | "em-breve" | "no-ar" | "encerrado";

export const ANTECEDENCIA_CONTAGEM_DROP = 14 * 24 * 60 * 60 * 1000;

export function estadoDrop({ inicio, fim, esgotado }: PeriodoDrop, agora = Date.now()): EstadoDrop {
  if (esgotado || (fim && Date.parse(fim) <= agora)) return "encerrado";
  const abertura = Date.parse(inicio ?? "");
  if (!Number.isFinite(abertura)) return "sem-data";
  return abertura <= agora ? "no-ar" : "em-breve";
}
