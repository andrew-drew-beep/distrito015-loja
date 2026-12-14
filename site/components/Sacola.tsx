"use client";

import Link from "next/link";
import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import type { ItemSacola } from "@/lib/tipos";
import { brl } from "@/lib/formato";
import { IconeFechar } from "./Icones";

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

type Ctx = {
  itens: ItemSacola[];
  catalogo: ResumoCatalogo;
  aberta: boolean;
  abrir: () => void;
  fechar: () => void;
  adicionar: (i: ItemSacola) => void;
  mudarQtd: (idx: number, qtd: number) => void;
  remover: (idx: number) => void;
  limpar: () => void;
  quantidade: number;
  subtotalCentavos: number;
  pronta: boolean;
};

const SacolaCtx = createContext<Ctx | null>(null);
const CHAVE = "d015_sacola_v1";

export function SacolaProvider({ catalogo, children }: { catalogo: ResumoCatalogo; children: React.ReactNode }) {
  const [itens, setItens] = useState<ItemSacola[]>([]);
  const [aberta, setAberta] = useState(false);
  const [pronta, setPronta] = useState(false);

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

  const adicionar = useCallback((novo: ItemSacola) => {
    setItens((atual) => {
      const i = atual.findIndex((x) => x.slug === novo.slug && x.cor === novo.cor && x.tamanho === novo.tamanho);
      if (i >= 0) return atual.map((x, n) => (n === i ? { ...x, qtd: Math.min(10, x.qtd + novo.qtd) } : x));
      return [...atual, novo];
    });
    setAberta(true);
  }, []);

  const valor = useMemo<Ctx>(() => {
    const subtotal = itens.reduce((s, i) => s + (catalogo[i.slug]?.precoCentavos ?? 0) * i.qtd, 0);
    return {
      itens,
      catalogo,
      aberta,
      pronta,
      abrir: () => setAberta(true),
      fechar: () => setAberta(false),
      adicionar,
      mudarQtd: (idx, qtd) => setItens((a) => a.map((x, n) => (n === idx ? { ...x, qtd: Math.max(1, Math.min(10, qtd)) } : x))),
      remover: (idx) => setItens((a) => a.filter((_, n) => n !== idx)),
      limpar: () => setItens([]),
      quantidade: itens.reduce((s, i) => s + i.qtd, 0),
      subtotalCentavos: subtotal,
    };
  }, [itens, catalogo, aberta, pronta, adicionar]);

  return (
    <SacolaCtx.Provider value={valor}>
      {children}
      <SacolaDrawer />
    </SacolaCtx.Provider>
  );
}

export function useSacola() {
  const c = useContext(SacolaCtx);
  if (!c) throw new Error("useSacola fora do SacolaProvider");
  return c;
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
              <img src="/cenas/brutto.webp" alt="Brutto, o gnomo da Distrito015" />
              <p>Sacola vazia. O Brutto tá de olho.</p>
              <Link href="/loja" className="btn btn--secundario" onClick={s.fechar}>
                Ver peças
              </Link>
            </div>
          </div>
        ) : (
          <>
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
