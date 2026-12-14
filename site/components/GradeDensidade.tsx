"use client";

import { useEffect, useRef, useState } from "react";
import { flushSync } from "react-dom";

type Densidade = "normal" | "grande";
const CHAVE = "d015_densidade";

const Icone2 = () => (
  <svg width="18" height="18" viewBox="0 0 18 18" aria-hidden fill="currentColor"><rect x="1" y="1" width="7" height="16" /><rect x="10" y="1" width="7" height="16" /></svg>
);
const Icone4 = () => (
  <svg width="18" height="18" viewBox="0 0 18 18" aria-hidden fill="currentColor">
    <rect x="1" y="1" width="3" height="7" /><rect x="5.5" y="1" width="3" height="7" /><rect x="10" y="1" width="3" height="7" /><rect x="14.5" y="1" width="2.5" height="7" />
    <rect x="1" y="10" width="3" height="7" /><rect x="5.5" y="10" width="3" height="7" /><rect x="10" y="10" width="3" height="7" /><rect x="14.5" y="10" width="2.5" height="7" />
  </svg>
);

/**
 * Grade com botão de tamanho: peças grandes (2 por linha; 1 no celular) ou menores (4; 2 no celular).
 * A escolha fica salva no navegador. A troca anima com View Transitions quando o navegador suporta.
 */
export function GradeDensidade({ info, children }: { info?: React.ReactNode; children: React.ReactNode }) {
  const [d, setD] = useState<Densidade>("normal");
  const grade = useRef<HTMLDivElement>(null);

  useEffect(() => {
    try {
      const salvo = localStorage.getItem(CHAVE);
      if (salvo === "grande" || salvo === "normal") setD(salvo);
    } catch {
      /* sem armazenamento */
    }
  }, []);

  function mudar(nova: Densidade) {
    if (nova === d) return;
    const aplicar = () => {
      setD(nova);
      try {
        localStorage.setItem(CHAVE, nova);
      } catch {}
    };
    const doc = document as Document & { startViewTransition?: (cb: () => void) => { finished: Promise<void> } };
    const reduzir = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const cards = [...(grade.current?.children ?? [])] as HTMLElement[];
    if (!doc.startViewTransition || reduzir || cards.length > 40) return aplicar();
    // Nomes únicos só durante a transição, para não colidir com outros cards da página.
    cards.forEach((c, i) => (c.style.viewTransitionName = `grade-card-${i}`));
    const t = doc.startViewTransition(() => flushSync(aplicar));
    t.finished.finally(() => cards.forEach((c) => (c.style.viewTransitionName = "")));
  }

  return (
    <>
      <div className="grade-barra">
        <div className="muted" style={{ fontSize: 14 }}>{info}</div>
        <div className="densidade" role="group" aria-label="Tamanho das peças na grade">
          <button type="button" aria-pressed={d === "grande"} onClick={() => mudar("grande")} aria-label="Peças grandes" title="Peças grandes">
            <Icone2 />
          </button>
          <button type="button" aria-pressed={d === "normal"} onClick={() => mudar("normal")} aria-label="Peças menores" title="Peças menores">
            <Icone4 />
          </button>
        </div>
      </div>
      <div ref={grade} className={`grade grade--${d}`}>
        {children}
      </div>
    </>
  );
}
