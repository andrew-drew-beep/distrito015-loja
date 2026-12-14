"use client";

import { useEffect, useRef, useState } from "react";

const SIMBOLOS = "ABCDEFGHJKLMNPQRSTUVWXYZ0123456789#%&*@$";
const NUMEROS = "0123456789";

type Props = {
  texto: string;
  /** visivel: ao entrar na tela · hover: ao passar o mouse/foco no alvo · ambos */
  gatilho?: "visivel" | "hover" | "ambos";
  duracao?: number;
  className?: string;
};

const semMovimento = () =>
  typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/**
 * Texto que embaralha e se acerta da esquerda para a direita, como senha sendo quebrada.
 * Cada letra ocupa a largura da letra final, então a linha não pula.
 * Leitor de tela recebe só o texto final.
 */
export function Decodifica({ texto, gatilho = "visivel", duracao = 650, className }: Props) {
  const ref = useRef<HTMLSpanElement>(null);
  const [quadro, setQuadro] = useState<string[] | null>(null);
  const rodando = useRef(false);

  useEffect(() => {
    const el = ref.current;
    if (!el || semMovimento()) return;
    const soNumeros = /^[\d:\s]+$/.test(texto);
    const pool = soNumeros ? NUMEROS : SIMBOLOS;

    function rodar() {
      if (rodando.current) return;
      rodando.current = true;
      const inicio = performance.now();
      const letras = [...texto];
      let ultimo = 0;
      const passo = (agora: number) => {
        const t = Math.min(1, (agora - inicio) / duracao);
        if (agora - ultimo > 45 || t === 1) {
          ultimo = agora;
          setQuadro(
            letras.map((c, i) => {
              if (/\s|[.,:;—–-]/.test(c)) return c;
              const resolve = (i + 1) / letras.length;
              return t >= resolve * 0.92 ? c : pool[Math.floor(Math.random() * pool.length)];
            })
          );
        }
        if (t < 1) requestAnimationFrame(passo);
        else {
          setQuadro(null);
          rodando.current = false;
        }
      };
      requestAnimationFrame(passo);
    }

    const limpar: (() => void)[] = [];
    if (gatilho === "visivel" || gatilho === "ambos") {
      const io = new IntersectionObserver(
        (es) => {
          if (es.some((e) => e.isIntersecting)) {
            rodar();
            io.disconnect();
          }
        },
        { threshold: 0.6 }
      );
      io.observe(el);
      limpar.push(() => io.disconnect());
    }
    if (gatilho === "hover" || gatilho === "ambos") {
      const alvo = (el.closest("[data-decodifica-alvo]") as HTMLElement | null) ?? el;
      alvo.addEventListener("mouseenter", rodar);
      alvo.addEventListener("focusin", rodar);
      limpar.push(() => {
        alvo.removeEventListener("mouseenter", rodar);
        alvo.removeEventListener("focusin", rodar);
      });
    }
    return () => limpar.forEach((f) => f());
  }, [texto, gatilho, duracao]);

  // Cada palavra fica inteira (só quebra linha nos espaços); cada letra guarda a largura da letra final.
  const palavras: { letras: string[]; inicio: number }[] = [];
  let pos = 0;
  for (const p of texto.split(" ")) {
    palavras.push({ letras: [...p], inicio: pos });
    pos += [...p].length + 1;
  }
  return (
    <span ref={ref} className={`decodifica${quadro ? " decodifica--ativa" : ""}${className ? ` ${className}` : ""}`}>
      <span className="sr-only">{texto}</span>
      <span aria-hidden="true">
        {palavras.map((w, n) => (
          <span key={n}>
            {n > 0 && " "}
            <span className="decodifica__p">
              {w.letras.map((c, i) => (
                <span key={i} className="decodifica__c">
                  <span className="decodifica__f">{c}</span>
                  {quadro && <span className="decodifica__r">{quadro[w.inicio + i]}</span>}
                </span>
              ))}
            </span>
          </span>
        ))}
      </span>
    </span>
  );
}
