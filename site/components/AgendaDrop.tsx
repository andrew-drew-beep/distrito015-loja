"use client";

import { useEffect, useState } from "react";
import type { ModoPreviaDrop } from "@/lib/previa-drop";
import { LinkDrop, useNavegacaoDrop } from "./TransicaoDrop";
import { IconeSeta } from "./Icones";
import styles from "./DropHome.module.css";

const dataDrop = new Intl.DateTimeFormat("pt-BR", {
  timeZone: "America/Sao_Paulo", day: "2-digit", month: "short", hour: "2-digit", minute: "2-digit",
});

export function AgendaDrop({ nome, imagem, inicio, fim, referencia, previa }: {
  nome: string; imagem: string; inicio: string; fim: string | null; referencia: number; previa: ModoPreviaDrop | null;
}) {
  const abertura = Date.parse(inicio);
  const fechamento = Date.parse(fim ?? "");
  const [relogio, setRelogio] = useState({ referencia, agora: referencia });
  const agora = relogio.referencia === referencia ? relogio.agora : referencia;
  const noAr = agora >= abertura && !(agora >= fechamento);
  const setSimularNoAr = useNavegacaoDrop()?.setSimularNoAr;

  useEffect(() => {
    const partida = performance.now();
    let timer: number;
    function atualizar() {
      const instante = referencia + performance.now() - partida;
      setRelogio({ referencia, agora: instante });
      if (instante < abertura) timer = window.setTimeout(atualizar, Math.min(1_000, abertura - instante));
      else if (instante < fechamento) timer = window.setTimeout(atualizar, Math.min(86_400_000, fechamento - instante));
    }
    atualizar();
    return () => window.clearTimeout(timer);
  }, [abertura, fechamento, referencia]);

  useEffect(() => {
    if (!previa || !noAr || !setSimularNoAr) return;
    setSimularNoAr(true);
    return () => setSimularNoAr(false);
  }, [previa, noAr, setSimularNoAr]);

  if (agora >= fechamento) return null;

  const total = Math.max(0, Math.ceil((abertura - agora) / 1000));
  const blocos = [
    [Math.floor(total / 86_400), "Dias"],
    [Math.floor(total / 3600) % 24, "Horas"],
    [Math.floor(total / 60) % 60, "Min"],
    [total % 60, "Seg"],
  ] as const;

  return (
    <aside className={`${styles.agenda}${noAr ? ` ${styles.agendaNoAr}` : ""}`} aria-label={noAr ? "Drop no ar" : "Próximo drop"}>
      <LinkDrop className={styles.agendaLink} previa={previa && noAr ? "drop" : previa ?? undefined}>
        <img src={imagem} alt="" className={styles.miniatura} />
        <div>
          <span className="rotulo" aria-live="polite">{noAr ? "Drop no ar" : "Próximo drop"}</span>
          <strong>{nome}</strong>
          {noAr ? <small>Entrar no Drop ULTRA</small> : <time dateTime={inicio}>{dataDrop.format(new Date(inicio))} · Brasília</time>}
        </div>
        <IconeSeta size={16} />
      </LinkDrop>
      {!noAr && (
        <div className="contador" role="timer" aria-label={`Faltam ${blocos[0][0]} dias, ${blocos[1][0]} horas, ${blocos[2][0]} minutos e ${blocos[3][0]} segundos`}>
          {blocos.map(([valor, unidade]) => (
            <span key={unidade}>{String(valor).padStart(2, "0")}<small>{unidade}</small></span>
          ))}
        </div>
      )}
    </aside>
  );
}
