"use client";

import { useEffect, useRef, useState } from "react";
import { IconeBusca, IconeFechar, IconePlay } from "./Icones";

export type Midia = { src: string; alt: string; tipo: string; video: boolean; baixa?: boolean };

const ZOOM = 2.6;
const LENTE = 210;

type Lente = { x: number; y: number; w: number; h: number; bx: number; by: number };

/** Área visível da foto dentro do quadro (object-fit: contain + padding). */
function areaDaFoto(img: HTMLImageElement) {
  const r = img.getBoundingClientRect();
  const cs = getComputedStyle(img);
  const pl = parseFloat(cs.paddingLeft) || 0;
  const pt = parseFloat(cs.paddingTop) || 0;
  const cw = r.width - pl - (parseFloat(cs.paddingRight) || 0);
  const ch = r.height - pt - (parseFloat(cs.paddingBottom) || 0);
  const nw = img.naturalWidth || cw;
  const nh = img.naturalHeight || ch;
  const esc = Math.min(cw / nw, ch / nh);
  const w = nw * esc;
  const h = nh * esc;
  return { left: r.left + pl + (cw - w) / 2, top: r.top + pt + (ch - h) / 2, w, h };
}

export function Galeria({
  midias,
  atual,
  setAtual,
  fotoRef,
  demo,
}: {
  midias: Midia[];
  atual: number;
  setAtual: (i: number) => void;
  fotoRef: React.RefObject<HTMLDivElement | null>;
  demo: boolean;
}) {
  const m = midias[Math.min(atual, midias.length - 1)];
  const imgRef = useRef<HTMLImageElement>(null);
  const [lente, setLente] = useState<Lente | null>(null);
  const [tela, setTela] = useState<{ fx: number; fy: number } | null>(null);

  useEffect(() => setLente(null), [m?.src]);

  function mover(e: React.PointerEvent) {
    if (e.pointerType !== "mouse" || m.video || !imgRef.current || !fotoRef.current) return;
    const a = areaDaFoto(imgRef.current);
    const px = e.clientX - a.left;
    const py = e.clientY - a.top;
    if (px < 0 || py < 0 || px > a.w || py > a.h) return setLente(null);
    const q = fotoRef.current.getBoundingClientRect();
    setLente({
      x: e.clientX - q.left - LENTE / 2,
      y: e.clientY - q.top - LENTE / 2,
      w: a.w * ZOOM,
      h: a.h * ZOOM,
      bx: -(px * ZOOM - LENTE / 2),
      by: -(py * ZOOM - LENTE / 2),
    });
  }

  function ampliar(e?: React.MouseEvent) {
    if (m.video) return;
    let fx = 0.5;
    let fy = 0.4;
    if (e && imgRef.current) {
      const a = areaDaFoto(imgRef.current);
      fx = Math.min(1, Math.max(0, (e.clientX - a.left) / a.w));
      fy = Math.min(1, Math.max(0, (e.clientY - a.top) / a.h));
    }
    setLente(null);
    setTela({ fx, fy });
  }

  return (
    <div className="galeria">
      <div className="galeria__miniaturas" role="tablist" aria-label="Imagens">
        {midias.map((x, i) => (
          <button
            key={x.src}
            role="tab"
            className={`galeria__mini${x.video ? " galeria__mini--video" : ""}`}
            aria-selected={i === atual}
            aria-current={i === atual}
            onClick={() => setAtual(i)}
            aria-label={x.alt}
          >
            {x.video ? (
              <span style={{ display: "grid", justifyItems: "center", gap: 4 }}>
                <IconePlay size={18} />
                VÍDEO
              </span>
            ) : (
              <img src={x.src} alt="" loading="lazy" />
            )}
          </button>
        ))}
      </div>
      <div
        ref={fotoRef}
        className={`galeria__principal${m.video ? "" : " galeria__principal--zoom"}`}
        onPointerMove={mover}
        onPointerLeave={() => setLente(null)}
        onClick={(e) => ampliar(e)}
      >
        {m.video ? (
          <video key={m.src} src={m.src} autoPlay muted loop playsInline controls aria-label={m.alt} />
        ) : (
          <img
            key={m.src}
            ref={imgRef}
            src={m.src}
            alt={m.alt}
            className={`galeria__foto${m.tipo === "frente" || m.tipo === "costas" ? " limpa" : ""}${m.tipo === "cor" ? " galeria__foto--par" : ""}`}
          />
        )}
        {lente && (
          <div
            className="lupa"
            aria-hidden
            style={{
              left: lente.x,
              top: lente.y,
              width: LENTE,
              height: LENTE,
              backgroundImage: `url(${m.src})`,
              backgroundSize: `${lente.w}px ${lente.h}px`,
              backgroundPosition: `${lente.bx}px ${lente.by}px`,
            }}
          />
        )}
        {!m.video && (
          <button
            type="button"
            className="galeria__ampliar"
            onClick={(e) => {
              e.stopPropagation();
              ampliar();
            }}
            aria-label="Ampliar foto"
          >
            <IconeBusca size={18} />
          </button>
        )}
        {demo && m.baixa && <span className="galeria__aviso">Recorte do catálogo · foto em alta pendente</span>}
      </div>
      {tela && <TelaZoom src={m.src} alt={m.alt} foco={tela} fechar={() => history.back()} aoFechar={() => setTela(null)} />}
    </div>
  );
}

/** Foto em tela cheia: arrastar para ver a estampa; no celular dá para pinçar. Voltar do navegador fecha. */
function TelaZoom({
  src,
  alt,
  foco,
  fechar,
  aoFechar,
}: {
  src: string;
  alt: string;
  foco: { fx: number; fy: number };
  fechar: () => void;
  aoFechar: () => void;
}) {
  const caixa = useRef<HTMLDivElement>(null);
  const arraste = useRef<{ x: number; y: number; sl: number; st: number } | null>(null);

  const aoFecharRef = useRef(aoFechar);
  aoFecharRef.current = aoFechar;

  useEffect(() => {
    history.pushState({ zoom: true }, "");
    const voltar = () => aoFecharRef.current();
    const esc = (e: KeyboardEvent) => e.key === "Escape" && history.back();
    window.addEventListener("popstate", voltar);
    window.addEventListener("keydown", esc);
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("popstate", voltar);
      window.removeEventListener("keydown", esc);
      document.body.style.overflow = "";
    };
  }, []);

  function centralizar(img: HTMLImageElement) {
    const c = caixa.current;
    if (!c) return;
    c.scrollLeft = img.offsetWidth * foco.fx - c.clientWidth / 2;
    c.scrollTop = img.offsetHeight * foco.fy - c.clientHeight / 2;
  }

  return (
    <div className="zoom-tela" role="dialog" aria-modal="true" aria-label={`Ampliado: ${alt}`}>
      <div
        ref={caixa}
        className="zoom-tela__caixa"
        onPointerDown={(e) => {
          if (e.pointerType !== "mouse" || !caixa.current) return;
          arraste.current = { x: e.clientX, y: e.clientY, sl: caixa.current.scrollLeft, st: caixa.current.scrollTop };
        }}
        onPointerMove={(e) => {
          const a = arraste.current;
          if (!a || !caixa.current) return;
          caixa.current.scrollLeft = a.sl - (e.clientX - a.x);
          caixa.current.scrollTop = a.st - (e.clientY - a.y);
        }}
        onPointerUp={() => (arraste.current = null)}
        onPointerLeave={() => (arraste.current = null)}
      >
        <img src={src} alt={alt} draggable={false} onLoad={(e) => centralizar(e.currentTarget)} />
      </div>
      <button className="icone-btn zoom-tela__fechar" onClick={fechar} aria-label="Fechar">
        <IconeFechar />
      </button>
      <span className="zoom-tela__dica rotulo">Arraste para ver os detalhes</span>
    </div>
  );
}
