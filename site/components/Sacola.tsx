"use client";

import Link from "next/link";
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import type { ItemSacola } from "@/lib/tipos";
import { brl } from "@/lib/formato";
import { descontoPixItens, faltaFreteGratis } from "@/lib/precos";
import { IconeFechar, IconeSacola } from "./Icones";

export type ResumoProduto = {
  nome: string;
  marca: string;
  tipo: "propria" | "revenda";
  precoCentavos: number;
  precoTeste: boolean;
  imagem: string;
  cores: { id: string; nome: string }[];
};
export type ResumoCatalogo = Record<string, ResumoProduto>;

/** Regras comerciais que o navegador precisa mostrar (o servidor recalcula tudo no pedido). */
export type Regras = {
  descontoPixPct: number | null;
  descontoPixTeste: boolean;
  freteGratisMinCentavos: number | null;
  freteGratisTeste: boolean;
};

type Adicionado = { id: number; nome: string; detalhe: string };

type Ctx = {
  itens: ItemSacola[];
  catalogo: ResumoCatalogo;
  regras: Regras;
  aberta: boolean;
  abrir: () => void;
  fechar: () => void;
  /** origem: elemento com a foto da peça, para a animação até a sacola */
  adicionar: (i: ItemSacola, origem?: HTMLElement | null) => void;
  mudarQtd: (idx: number, qtd: number) => void;
  remover: (idx: number) => void;
  limpar: () => void;
  quantidade: number;
  subtotalCentavos: number;
  descontoPixCentavos: number;
  pronta: boolean;
  pulo: number; // muda a cada peça que chega na sacola (o número do ícone pula)
};

const SacolaCtx = createContext<Ctx | null>(null);
const CHAVE = "d015_sacola_v1";

const semMovimento = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/** A foto da peça voa até o ícone da sacola. Resolve quando chega (ou na hora, sem animação). */
function voarParaSacola(origem: HTMLElement | null | undefined): Promise<void> {
  const alvo = document.querySelector<HTMLElement>("[data-alvo-sacola]");
  const img = origem instanceof HTMLImageElement ? origem : origem?.querySelector("img");
  if (!alvo || !img || semMovimento() || typeof img.animate !== "function") return Promise.resolve();
  const a = img.getBoundingClientRect();
  const b = alvo.getBoundingClientRect();
  if (a.width === 0 || b.width === 0) return Promise.resolve();
  const lado = Math.min(a.width, a.height, 260);
  const x0 = a.left + a.width / 2 - lado / 2;
  const y0 = a.top + a.height / 2 - lado / 2;
  const voo = document.createElement("img");
  voo.src = img.currentSrc || img.src;
  voo.alt = "";
  voo.className = "voo-sacola";
  Object.assign(voo.style, { left: `${x0}px`, top: `${y0}px`, width: `${lado}px`, height: `${lado}px` });
  document.body.appendChild(voo);
  const dx = b.left + b.width / 2 - (x0 + lado / 2);
  const dy = b.top + b.height / 2 - (y0 + lado / 2);
  const fim = Math.max(0.08, 26 / lado);
  const anim = voo.animate(
    [
      { transform: "translate(0, 0) scale(1) rotate(0deg)", opacity: 1 },
      { transform: `translate(${dx * 0.35}px, ${dy * 0.35 - 80}px) scale(${(1 + fim) / 2.2}) rotate(-8deg)`, opacity: 1, offset: 0.45 },
      { transform: `translate(${dx}px, ${dy}px) scale(${fim}) rotate(-14deg)`, opacity: 0.35 },
    ],
    { duration: 700, easing: "cubic-bezier(.55,0,.25,1)" }
  );
  const tirar = () => voo.remove();
  return anim.finished.then(tirar, tirar);
}

export function SacolaProvider({ catalogo, regras, children }: { catalogo: ResumoCatalogo; regras: Regras; children: React.ReactNode }) {
  const [itens, setItens] = useState<ItemSacola[]>([]);
  const [aberta, setAberta] = useState(false);
  const [pronta, setPronta] = useState(false);
  const [pulo, setPulo] = useState(0);
  const [aviso, setAviso] = useState<Adicionado | null>(null);

  useEffect(() => {
    try {
      const salvo = JSON.parse(localStorage.getItem(CHAVE) ?? "[]") as ItemSacola[];
      setItens(salvo.filter((i) => catalogo[i.slug]));
    } catch {
      /* armazenamento indisponível */
    }
    setPronta(true);
  }, [catalogo]);

  useEffect(() => {
    if (!pronta) return;
    try {
      localStorage.setItem(CHAVE, JSON.stringify(itens));
    } catch {
      /* ignora */
    }
  }, [itens, pronta]);

  useEffect(() => {
    document.body.style.overflow = aberta ? "hidden" : "";
    const esc = (e: KeyboardEvent) => e.key === "Escape" && setAberta(false);
    window.addEventListener("keydown", esc);
    return () => window.removeEventListener("keydown", esc);
  }, [aberta]);

  // Confirma a adição sem abrir nada por cima da página: a peça voa, o número pula e um aviso curto aparece.
  const adicionar = useCallback(
    (novo: ItemSacola, origem?: HTMLElement | null) => {
      setItens((atual) => {
        const i = atual.findIndex((x) => x.slug === novo.slug && x.cor === novo.cor && x.tamanho === novo.tamanho);
        if (i >= 0) return atual.map((x, n) => (n === i ? { ...x, qtd: Math.min(10, x.qtd + novo.qtd) } : x));
        return [...atual, novo];
      });
      const p = catalogo[novo.slug];
      const cor = p?.cores.find((c) => c.id === novo.cor)?.nome ?? novo.cor;
      voarParaSacola(origem).then(() => {
        setPulo((n) => n + 1);
        setAviso({ id: Date.now(), nome: p?.nome ?? novo.slug, detalhe: `${cor} · ${novo.tamanho}` });
      });
    },
    [catalogo]
  );

  const valor = useMemo<Ctx>(() => {
    const linhas = itens.map((i) => ({ precoUnitCentavos: catalogo[i.slug]?.precoCentavos ?? 0, qtd: i.qtd }));
    const subtotal = linhas.reduce((s, l) => s + l.precoUnitCentavos * l.qtd, 0);
    return {
      itens,
      catalogo,
      regras,
      aberta,
      pronta,
      pulo,
      abrir: () => {
        setAviso(null);
        setAberta(true);
      },
      fechar: () => setAberta(false),
      adicionar,
      mudarQtd: (idx, qtd) => setItens((a) => a.map((x, n) => (n === idx ? { ...x, qtd: Math.max(1, Math.min(10, qtd)) } : x))),
      remover: (idx) => setItens((a) => a.filter((_, n) => n !== idx)),
      limpar: () => setItens([]),
      quantidade: itens.reduce((s, i) => s + i.qtd, 0),
      subtotalCentavos: subtotal,
      descontoPixCentavos: descontoPixItens(linhas, regras.descontoPixPct),
    };
  }, [itens, catalogo, regras, aberta, pronta, pulo, adicionar]);

  return (
    <SacolaCtx.Provider value={valor}>
      {children}
      <AvisoAdicionado aviso={aviso} fechar={() => setAviso(null)} abrir={valor.abrir} />
      <SacolaDrawer />
    </SacolaCtx.Provider>
  );
}

export function useSacola() {
  const c = useContext(SacolaCtx);
  if (!c) throw new Error("useSacola fora do SacolaProvider");
  return c;
}

function AvisoAdicionado({ aviso, fechar, abrir }: { aviso: Adicionado | null; fechar: () => void; abrir: () => void }) {
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [topo, setTopo] = useState(72);
  useEffect(() => {
    if (!aviso) return;
    // Logo abaixo do header, onde quer que ele esteja (no topo da página há as faixas de aviso).
    const h = document.querySelector(".header")?.getBoundingClientRect();
    if (h) setTopo(Math.max(8, h.bottom + 8));
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(fechar, 5000);
    return () => {
      if (timer.current) clearTimeout(timer.current);
    };
  }, [aviso, fechar]);
  return (
    <div className="aviso-add-area" aria-live="polite" style={{ top: topo }}>
      {aviso && (
        <div key={aviso.id} className="aviso-add" role="status">
          <div style={{ display: "grid", gap: 2, minWidth: 0 }}>
            <span className="rotulo" style={{ color: "var(--azul-neon)" }}>Na sacola</span>
            <strong className="aviso-add__nome">{aviso.nome}</strong>
            <span className="fraco" style={{ fontSize: 13 }}>{aviso.detalhe}</span>
          </div>
          <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
            <button className="btn btn--secundario btn--mini" onClick={abrir}>Ver sacola</button>
            <Link className="btn btn--primario btn--mini" href="/checkout" onClick={fechar}>Finalizar</Link>
            <button className="icone-btn" onClick={fechar} aria-label="Fechar aviso"><IconeFechar size={18} /></button>
          </div>
        </div>
      )}
    </div>
  );
}

/** Barra "faltam R$ X para frete grátis". Some se a marca não definiu o mínimo. */
export function BarraFreteGratis({ subtotalCentavos }: { subtotalCentavos: number }) {
  const { regras } = useSacola();
  const falta = faltaFreteGratis(subtotalCentavos, regras.freteGratisMinCentavos);
  if (falta === null || !regras.freteGratisMinCentavos) return null;
  const pct = Math.min(100, Math.round((subtotalCentavos / regras.freteGratisMinCentavos) * 100));
  return (
    <div className={`frete-gratis${falta === 0 ? " frete-gratis--ok" : ""}`}>
      <p>
        {falta === 0 ? (
          <><strong>Frete grátis liberado</strong> na opção mais econômica.</>
        ) : (
          <>Faltam <strong className="mono">{brl(falta)}</strong> para frete grátis.</>
        )}
        {regras.freteGratisTeste && <span className="teste" style={{ marginLeft: 8 }}>VALOR DE TESTE</span>}
      </p>
      <div className="frete-gratis__trilho" role="progressbar" aria-valuemin={0} aria-valuemax={100} aria-valuenow={pct} aria-label="Progresso até o frete grátis">
        <span style={{ width: `${pct}%` }} />
      </div>
    </div>
  );
}

function SacolaDrawer() {
  const s = useSacola();
  if (!s.aberta) return null;
  const temTeste = s.itens.some((i) => s.catalogo[i.slug]?.precoTeste);
  return (
    <>
      <div className="veu" onClick={s.fechar} />
      <aside className="drawer" role="dialog" aria-modal="true" aria-label="Sacola">
        <div className="drawer__topo">
          <span className="rotulo">Sacola ({s.quantidade})</span>
          <button className="icone-btn" onClick={s.fechar} aria-label="Fechar sacola">
            <IconeFechar />
          </button>
        </div>

        {s.itens.length === 0 ? (
          <div className="drawer__lista">
            <div className="vazio">
              <IconeSacola size={32} />
              <h2 className="display">Sua sacola está vazia</h2>
              <Link href="/loja" className="btn btn--secundario" onClick={s.fechar}>
                Ver peças
              </Link>
            </div>
          </div>
        ) : (
          <>
            <div style={{ padding: "16px 20px 0" }}>
              <BarraFreteGratis subtotalCentavos={s.subtotalCentavos} />
            </div>
            <ul className="drawer__lista" style={{ listStyle: "none", margin: 0 }}>
              {s.itens.map((i, idx) => {
                const p = s.catalogo[i.slug];
                if (!p) return null;
                const cor = p.cores.find((c) => c.id === i.cor)?.nome ?? i.cor;
                return (
                  <li key={`${i.slug}-${i.cor}-${i.tamanho}`} className="item-sacola">
                    <Link href={`/produto/${i.slug}`} className="item-sacola__img" onClick={s.fechar}>
                      <img src={p.imagem} alt="" />
                    </Link>
                    <div style={{ display: "grid", gap: 6 }}>
                      <div style={{ display: "flex", justifyContent: "space-between", gap: 8 }}>
                        <strong className="card__nome">{p.nome}</strong>
                        <span className="mono">{brl(p.precoCentavos * i.qtd)}</span>
                      </div>
                      <span className="fraco" style={{ fontSize: 13 }}>
                        {cor} · {i.tamanho}
                        {p.tipo === "revenda" ? " · original sob encomenda" : ""}
                      </span>
                      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                        <div className="qtd">
                          <button onClick={() => s.mudarQtd(idx, i.qtd - 1)} aria-label="Diminuir">−</button>
                          <span>{i.qtd}</span>
                          <button onClick={() => s.mudarQtd(idx, i.qtd + 1)} aria-label="Aumentar">+</button>
                        </div>
                        <button className="fraco" style={{ fontSize: 13, textDecoration: "underline" }} onClick={() => s.remover(idx)}>
                          Remover
                        </button>
                      </div>
                    </div>
                  </li>
                );
              })}
            </ul>
            <div className="drawer__rodape">
              <div className="linha-total">
                <span>Subtotal</span>
                <strong className="mono" style={{ color: "var(--texto)" }}>{brl(s.subtotalCentavos)}</strong>
              </div>
              {s.descontoPixCentavos > 0 && (
                <div className="linha-total linha-pix">
                  <span>No Pix ({s.regras.descontoPixPct}% off nas peças)</span>
                  <strong className="mono">{brl(s.subtotalCentavos - s.descontoPixCentavos)}</strong>
                </div>
              )}
              <p className="fraco" style={{ fontSize: 13 }}>Frete calculado no próximo passo, antes do pagamento.</p>
              {temTeste && <span className="teste">CONTÉM PREÇO DE TESTE</span>}
              <Link href="/checkout" className="btn btn--primario btn--bloco" onClick={s.fechar}>
                Finalizar compra
              </Link>
            </div>
          </>
        )}
      </aside>
    </>
  );
}
